CREATE OR REPLACE FUNCTION "Sessions_GetParentCandidatesSp"(p_search text, p_environment_user_key text, p_selected_key text, p_offset integer, p_child_session_key text)
RETURNS TABLE ("SessionID" integer, "SessionKey" text, "SessionName" text)
LANGUAGE sql STABLE AS $$
    -- Scalar subquery resolves the authorized subject's grandparent once before candidate paging.
    WITH preferred AS (
        SELECT p.parent_session_id AS session_id
        FROM sessions c JOIN sessions p ON p.session_id = c.parent_session_id
        WHERE c.session_key = p_child_session_key AND p_environment_user_key IS NULL
          AND (COALESCE(NULLIF(c.data,''),'{}')::jsonb -> 'Environment' IS NULL OR COALESCE(NULLIF(c.data,''),'{}')::jsonb -> 'Environment' ->> 'Mode' = 'Root')
          AND (COALESCE(NULLIF(p.data,''),'{}')::jsonb -> 'Environment' IS NULL OR COALESCE(NULLIF(p.data,''),'{}')::jsonb -> 'Environment' ->> 'Mode' = 'Root')
    )
    SELECT s.session_id, s.session_key::text, s.session_name::text
    FROM sessions s
    WHERE p_environment_user_key IS NULL AND NOT s.is_archived
      AND (COALESCE(NULLIF(s.data,''),'{}')::jsonb -> 'Environment' IS NULL OR COALESCE(NULLIF(s.data,''),'{}')::jsonb -> 'Environment' ->> 'Mode' = 'Root')
      AND s.agent_name = 'buffaly-agent'
      AND (COALESCE(NULLIF(s.data,''),'{}')::jsonb -> 'Specialization' IS NULL OR COALESCE(NULLIF(s.data,''),'{}')::jsonb -> 'Specialization' = 'null'::jsonb)
      AND ((p_selected_key IS NOT NULL AND lower(s.session_key) = lower(p_selected_key))
        OR (p_selected_key IS NULL AND (p_search = '' OR
          strpos(lower(s.session_name), lower(p_search)) > 0 OR strpos(lower(s.session_key), lower(p_search)) > 0)))
    ORDER BY CASE WHEN p_search <> '' AND
        (lower(s.session_key) = lower(p_search) OR lower(s.session_name) = lower(p_search)) THEN 0 ELSE 1 END,
        CASE WHEN s.session_id = (SELECT session_id FROM preferred) THEN 0 WHEN s.parent_session_id IS NULL THEN 1 ELSE 2 END,
        s.last_updated DESC, s.session_id DESC LIMIT 26 OFFSET p_offset;
$$;

-- Retain the existing page-only caller contract through the same authoritative reader.
CREATE OR REPLACE FUNCTION "Sessions_GetParentCandidatesSp"(p_search text, p_environment_user_key text, p_selected_key text, p_offset integer)
RETURNS TABLE ("SessionID" integer, "SessionKey" text, "SessionName" text)
LANGUAGE sql STABLE AS $$
    SELECT * FROM "Sessions_GetParentCandidatesSp"(p_search, p_environment_user_key, p_selected_key, p_offset, NULL);
$$;

-- Preserve existing three-argument callers through the same authoritative reader.
CREATE OR REPLACE FUNCTION "Sessions_GetParentCandidatesSp"(p_search text, p_environment_user_key text, p_selected_key text)
RETURNS TABLE ("SessionID" integer, "SessionKey" text, "SessionName" text)
LANGUAGE sql STABLE AS $$
    SELECT * FROM "Sessions_GetParentCandidatesSp"(p_search, p_environment_user_key, p_selected_key, 0, NULL);
$$;
