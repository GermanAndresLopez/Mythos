const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function searchMyths(query: string, threshold = 0.5, limit = 5) {
  const res = await fetch(`${API_URL}/api/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, threshold, limit }),
  });
  if (!res.ok) throw new Error(`Search failed: ${res.statusText}`);
  return res.json();
}

export async function triggerResearch(topic: string) {
  const res = await fetch(`${API_URL}/api/research`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  });
  if (!res.ok) throw new Error(`Research trigger failed: ${res.statusText}`);
  return res.json();
}

export async function fetchGraphData(filters?: {
  period_start?: number;
  period_end?: number;
  tradition?: string;
}) {
  const params = new URLSearchParams();
  if (filters?.period_start != null) params.set("period_start", String(filters.period_start));
  if (filters?.period_end != null) params.set("period_end", String(filters.period_end));
  if (filters?.tradition) params.set("tradition", filters.tradition);

  const res = await fetch(`${API_URL}/api/graph?${params}`);
  if (!res.ok) throw new Error(`Graph fetch failed: ${res.statusText}`);
  return res.json();
}

export async function fetchMapData(filters?: {
  year_start?: number;
  year_end?: number;
}) {
  const params = new URLSearchParams();
  if (filters?.year_start != null) params.set("year_start", String(filters.year_start));
  if (filters?.year_end != null) params.set("year_end", String(filters.year_end));

  const res = await fetch(`${API_URL}/api/map?${params}`);
  if (!res.ok) throw new Error(`Map fetch failed: ${res.statusText}`);
  return res.json();
}

export async function expandCulture(mythId: string, cultureName: string) {
  const res = await fetch(`${API_URL}/api/research/expand`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ myth_id: mythId, culture_name: cultureName }),
  });
  if (!res.ok) throw new Error(`Expand research failed: ${res.statusText}`);
  return res.json();
}

export async function fetchHypothesis(mythId: string) {
  const res = await fetch(`${API_URL}/api/hypothesis/${mythId}`);
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`Hypothesis fetch failed: ${res.statusText}`);
  }
  return res.json();
}
