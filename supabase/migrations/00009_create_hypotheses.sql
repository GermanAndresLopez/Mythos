CREATE TABLE hypotheses (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    myth_id          UUID NOT NULL REFERENCES myths(id) ON DELETE CASCADE UNIQUE,
    confidence_score FLOAT NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
    summary          TEXT NOT NULL,
    generated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_hypotheses_myth ON hypotheses(myth_id);
CREATE INDEX idx_hypotheses_confidence ON hypotheses(confidence_score DESC);
