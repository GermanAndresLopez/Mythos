import { useState, useEffect } from "react";
import { fetchGraphData } from "../lib/api";

export interface GraphFilters {
  period_start?: number;
  period_end?: number;
  tradition?: string;
}

interface GraphNode {
  id: string;
  name: string;
  type: "culture" | "myth";
  val: number;
}

interface GraphLink {
  source: string;
  target: string;
  summary: string;
  tradition: string;
}

export interface ForceGraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export function useGraphData() {
  const [graphData, setGraphData] = useState<ForceGraphData | null>(null);
  const [filters, setFilters] = useState<GraphFilters>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchGraphData(filters)
      .then((data) => {
        const nodes: GraphNode[] = [
          ...data.nodes.cultures.map(
            (c: { id: string; name: string }) => ({
              id: c.id,
              name: c.name,
              type: "culture" as const,
              val: 10,
            })
          ),
          ...data.nodes.myths.map(
            (m: { id: string; title: string }) => ({
              id: m.id,
              name: m.title,
              type: "myth" as const,
              val: 15,
            })
          ),
        ];
        const links: GraphLink[] = data.edges.map(
          (e: { source: string; target: string; summary: string; tradition: string }) => ({
            source: e.source,
            target: e.target,
            summary: e.summary,
            tradition: e.tradition,
          })
        );
        setGraphData({ nodes, links });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters]);

  return { graphData, filters, setFilters, loading, error };
}
