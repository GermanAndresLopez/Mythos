ALTER TABLE cultures ADD COLUMN IF NOT EXISTS center_point GEOMETRY(Point, 4326);

CREATE INDEX IF NOT EXISTS idx_cultures_center_point ON cultures USING GIST (center_point);

CREATE OR REPLACE FUNCTION get_cultures_geojson()
RETURNS jsonb
LANGUAGE sql STABLE
AS $$
    SELECT jsonb_build_object(
        'type', 'FeatureCollection',
        'features', COALESCE(jsonb_agg(
            jsonb_build_object(
                'type', 'Feature',
                'geometry', ST_AsGeoJSON(center_point)::jsonb,
                'properties', jsonb_build_object(
                    'id', id,
                    'name', name,
                    'period_start', period_start,
                    'period_end', period_end,
                    'language_family', language_family
                )
            )
        ) FILTER (WHERE center_point IS NOT NULL), '[]'::jsonb)
    )
    FROM cultures;
$$;
