CREATE TABLE accounts (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    culture_id              UUID NOT NULL REFERENCES cultures(id) ON DELETE CASCADE,
    myth_id                 UUID NOT NULL REFERENCES myths(id) ON DELETE CASCADE,
    summary                 TEXT NOT NULL,
    year_min                INTEGER,
    year_max                INTEGER,
    year_certainty          year_certainty NOT NULL DEFAULT 'bajo',
    interpretive_tradition  interpretive_tradition NOT NULL DEFAULT 'academica',
    embedding               vector(768),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(culture_id, myth_id)
);

CREATE INDEX idx_accounts_culture ON accounts(culture_id);
CREATE INDEX idx_accounts_myth ON accounts(myth_id);
CREATE INDEX idx_accounts_embedding ON accounts
    USING hnsw (embedding vector_cosine_ops)
    WITH (m = 16, ef_construction = 64);
