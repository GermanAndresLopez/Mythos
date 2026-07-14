export interface Myth {
  id: string;
  title: string;
  description: string;
  similarity?: number;
}

export interface Culture {
  id: string;
  name: string;
  period_start: number | null;
  period_end: number | null;
  language_family: string | null;
  lat?: number | null;
  lng?: number | null;
}

export interface Source {
  id: string;
  citation: string;
  source_type: "primaria" | "academica" | "divulgativa" | "especulativa";
  url: string | null;
}

export interface Motif {
  id: string;
  name: string;
}

export interface Account {
  id: string;
  culture_id: string;
  myth_id: string;
  summary: string;
  year_min: number | null;
  year_max: number | null;
  year_certainty: "alto" | "medio" | "bajo";
  interpretive_tradition:
    | "academica"
    | "religiosa-tradicional"
    | "especulativa-paleocontacto";
  cultures: Culture;
  sources: Source[];
  motifs: Motif[];
}

export interface MythSearchResult extends Myth {
  accounts: Account[];
}

export interface ResearchJob {
  id: string;
  myth_topic: string;
  myth_id: string | null;
  status: "pending" | "researching" | "needs_review" | "completed";
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface MapCulture {
  id: string;
  name: string;
  lat: number;
  lng: number;
  period_start: number | null;
  period_end: number | null;
  language_family: string | null;
  accounts: {
    id: string;
    summary: string;
    year_min: number | null;
    year_max: number | null;
    year_certainty: string;
    interpretive_tradition: string;
    myths: { id: string; title: string };
  }[];
}

export interface Hypothesis {
  myth_id: string;
  confidence_score: number;
  summary: string;
  factors: {
    independent_attestation: number;
    motif_overlap: number;
    temporal_proximity: number;
    source_quality: number;
  };
  generated_at: string;
}

export interface GraphData {
  nodes: {
    cultures: Culture[];
    myths: Myth[];
  };
  edges: {
    source: string;
    target: string;
    account_id: string;
    summary: string;
    tradition: string;
  }[];
}
