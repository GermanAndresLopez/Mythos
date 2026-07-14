import { useState, useCallback, useRef } from "react";
import { triggerResearch, expandCulture } from "../lib/api";
import { supabase } from "../lib/supabase";
import type { MythSearchResult, ResearchJob } from "../types/database";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function fetchMythById(mythId: string): Promise<MythSearchResult | null> {
  const res = await fetch(`${API_URL}/api/myth/${mythId}`);
  if (!res.ok) return null;
  return res.json();
}

export function useHomeData() {
  const [searchResults, setSearchResults] = useState<MythSearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [researchJob, setResearchJob] = useState<ResearchJob | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const cleanup = useCallback(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  }, []);

  const subscribeToJob = useCallback((jobId: string, mythIdToRefresh?: string) => {
    const channel = supabase
      .channel(`research-job-${jobId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "research_jobs",
          filter: `id=eq.${jobId}`,
        },
        async (payload) => {
          const updated = payload.new as ResearchJob;
          setResearchJob(updated);
          if (updated.status === "completed") {
            const targetId = mythIdToRefresh || updated.myth_id;
            if (targetId) {
              const myth = await fetchMythById(targetId);
              if (myth) setSearchResults([myth]);
            }
            setResearchJob(null);
            setLoading(false);
            cleanup();
          } else if (updated.status === "needs_review") {
            setLoading(false);
            cleanup();
          }
        }
      )
      .subscribe();
    channelRef.current = channel;
  }, [cleanup]);

  const search = useCallback(async (query: string) => {
    setLoading(true);
    setError(null);
    setResearchJob(null);
    setSearchResults(null);
    setHasSearched(true);
    cleanup();

    try {
      const job = await triggerResearch(query);
      setResearchJob({
        ...job,
        myth_topic: query,
        myth_id: null,
        error_message: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      subscribeToJob(job.job_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
      setLoading(false);
    }
  }, [cleanup, subscribeToJob]);

  const expandCultureMyth = useCallback(async (mythId: string, cultureName: string) => {
    setLoading(true);
    setError(null);
    setResearchJob(null);
    cleanup();

    try {
      const job = await expandCulture(mythId, cultureName);
      setResearchJob({
        ...job,
        myth_topic: `Expandiendo investigación: ${cultureName}`,
        myth_id: mythId,
        error_message: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      subscribeToJob(job.job_id, mythId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
      setLoading(false);
    }
  }, [cleanup, subscribeToJob]);

  return {
    searchResults,
    loading,
    error,
    researchJob,
    hasSearched,
    search,
    expandCultureMyth,
  };
}
