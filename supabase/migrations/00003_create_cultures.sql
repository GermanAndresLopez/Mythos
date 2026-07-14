CREATE TABLE cultures (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            TEXT NOT NULL UNIQUE,
    region_geojson  GEOMETRY(Polygon, 4326),
    period_start    INTEGER,
    period_end      INTEGER,
    language_family TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cultures_region ON cultures USING GIST (region_geojson);
CREATE INDEX idx_cultures_period ON cultures (period_start, period_end);
