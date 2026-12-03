-- The monthly recap's chart: results logged per calendar month from January 2025 up to the last full month, counted
-- like monthly-totals and MSP's statistics page (owner 2026-11-01: match the website), and everyone who took part
-- that month (the logger plus registered pair/team members, like monthly-totals.participants; standing rule
-- 2026-11-02). A month that sets no results record can still set a puzzlers record (November 2026).
-- Private profiles excluded (player.is_private; 2026-10-13); suspicious results and embargoed puzzles excluded.
WITH m AS (SELECT date_trunc('month', now()) AS stop),
t AS (
  SELECT t.tracked_at, t.player_id, t.team
  FROM puzzle_solving_time t JOIN player pl ON pl.id = t.player_id JOIN puzzle pz ON pz.id = t.puzzle_id, m
  WHERE NOT t.suspicious AND NOT pl.is_private AND (pz.hide_until IS NULL OR pz.hide_until <= now())
    AND t.tracked_at >= '2025-01-01' AND t.tracked_at < m.stop),
r AS (SELECT to_char(date_trunc('month', tracked_at), 'YYYY-MM') AS month, count(*) AS results FROM t GROUP BY 1),
p AS (
  SELECT to_char(date_trunc('month', t.tracked_at), 'YYYY-MM') AS month, count(DISTINCT pl.id) AS participants
  FROM t, LATERAL jsonb_array_elements(CASE WHEN t.team IS NULL THEN jsonb_build_array(jsonb_build_object('player_id', t.player_id))
    ELSE t.team::jsonb->'puzzlers' END) AS e(mb)
  JOIN player pl ON pl.id = nullif(e.mb->>'player_id', '')::uuid
  WHERE NOT pl.is_private
  GROUP BY 1)
SELECT r.month, r.results, p.participants FROM r JOIN p USING (month) ORDER BY 1;
