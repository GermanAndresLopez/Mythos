CREATE OR REPLACE FUNCTION match_myths(
    query_embedding vector(768),
    match_threshold float,
    match_count int
)
RETURNS TABLE (
    id uuid,
    title text,
    description text,
    similarity float
)
LANGUAGE sql STABLE
AS $$
    SELECT
        myths.id,
        myths.title,
        myths.description,
        1 - (myths.embedding <=> query_embedding) AS similarity
    FROM myths
    WHERE 1 - (myths.embedding <=> query_embedding) > match_threshold
    ORDER BY myths.embedding <=> query_embedding
    LIMIT match_count;
$$;
