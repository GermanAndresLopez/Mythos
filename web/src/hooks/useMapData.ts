import { useState, useEffect } from "react";
import { fetchMapData } from "../lib/api";
import type { MapCulture } from "../types/database";

export interface MapFilters {
  year_start?: number;
  year_end?: number;
}

export function useMapData() {
  const [cultures, setCultures] = useState<MapCulture[]>([]);
  const [filters, setFilters] = useState<MapFilters>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchMapData(filters)
      .then((data) => setCultures(data.cultures))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters]);

  return { cultures, filters, setFilters, loading, error };
}
