import { useState, useCallback, useRef } from "react";
import { searchMyths, triggerResearch } from "../lib/api";
import { supabase } from "../lib/supabase";
import type { MythSearchResult, ResearchJob } from "../types/database";

export function useSearch() {
  const [results, setResults] = useState<MythSearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [researchJob, setResearchJob] = useState<ResearchJob | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const cleanup = useCallback(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  }, []);

  const fetchMythData = useCallback(async (mythId: string) => {
    const { data: myth } = await supabase
      .from("myths")
      .select("id, title, description")
      .eq("id", mythId)
      .single();

    const { data: accounts } = await supabase
      .from("accounts")
      .select("*, cultures(*), sources(*)")
      .eq("myth_id", mythId);

    if (myth && accounts) {
      for (const account of accounts) {
        const { data: motifData } = await supabase
          .from("account_motifs")
          .select("motifs(id, name)")
          .eq("account_id", account.id);
        account.motifs = (motifData || []).map(
          (m: { motifs: { id: string; name: string } }) => m.motifs
        );
      }
      setResults([{ ...myth, similarity: 1.0, accounts }]);
    }
    setResearchJob(null);
    setLoading(false);
  }, []);

  const subscribeToJob = useCallback(
    (jobId: string) => {
      cleanup();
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
          (payload) => {
            const updated = payload.new as ResearchJob;
            setResearchJob(updated);
            if (updated.status === "completed" && updated.myth_id) {
              fetchMythData(updated.myth_id);
              cleanup();
            } else if (updated.status === "needs_review") {
              setLoading(false);
              cleanup();
            }
          }
        )
        .subscribe();
      channelRef.current = channel;
    },
    [cleanup, fetchMythData]
  );

  const search = useCallback(
    async (query: string) => {
      setLoading(true);
      setError(null);
      setResearchJob(null);
      setResults(null);
      cleanup();

      try {
        const data = await searchMyths(query);
        if (data.results.length > 0) {
          setResults(data.results);
          setLoading(false);
        } else {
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
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error desconocido");
        setLoading(false);
      }
    },
    [cleanup, subscribeToJob]
  );

  return { results, loading, error, researchJob, search };
}
