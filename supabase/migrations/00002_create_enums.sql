CREATE TYPE year_certainty AS ENUM ('alto', 'medio', 'bajo');

CREATE TYPE interpretive_tradition AS ENUM (
    'academica',
    'religiosa-tradicional',
    'especulativa-paleocontacto'
);

CREATE TYPE source_type AS ENUM (
    'primaria',
    'academica',
    'divulgativa',
    'especulativa'
);

CREATE TYPE research_job_status AS ENUM (
    'pending',
    'researching',
    'needs_review',
    'completed'
);
