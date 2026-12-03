-- The monthly recap: results logged in the last full calendar month, the way MSP's statistics page counts a month
-- (owner 2026-11-01: match the website; older solves typed in that month count, e.g. the achievement backfills of
-- October 2026), with the same month a year earlier. Hours, distinct puzzles, countries, pieces, new puzzlers and
-- personal-best moments of the month. Private profiles excluded from every column (player.is_private; owner decision
-- 2026-10-13), so the total sits a little below the website's; suspicious results and embargoed puzzles excluded.
WITH m AS (SELECT date_trunc('month', now()) - interval '1 month' AS start, date_trunc('month', now()) AS stop),
t AS (
  SELECT CASE WHEN t.tracked_at >= m.start THEN 'this' ELSE 'year_ago' END AS mo, t.player_id, t.puzzle_id,
         t.seconds_to_solve, t.finished_at, pl.country, pz.pieces_count
  FROM puzzle_solving_time t JOIN player pl ON pl.id = t.player_id JOIN puzzle pz ON pz.id = t.puzzle_id, m
  WHERE NOT t.suspicious AND NOT pl.is_private AND (pz.hide_until IS NULL OR pz.hide_until <= now())
    AND ((t.tracked_at >= m.start AND t.tracked_at < m.stop)
      OR (t.tracked_at >= m.start - interval '1 year' AND t.tracked_at < m.stop - interval '1 year'))),
-- Everyone who took part (standing rule 2026-11-02, like weekly-totals): the puzzler who logged each result plus the
-- registered members of their pair or team; guests typed in by name have no account and are not counted.
part AS (
  SELECT DISTINCT pl.id
  FROM puzzle_solving_time t JOIN puzzle pz ON pz.id = t.puzzle_id, m,
  LATERAL jsonb_array_elements(CASE WHEN t.team IS NULL THEN jsonb_build_array(jsonb_build_object('player_id', t.player_id))
    ELSE t.team::jsonb->'puzzlers' END) AS e(mb)
  JOIN player pl ON pl.id = nullif(e.mb->>'player_id', '')::uuid
  WHERE NOT t.suspicious AND NOT pl.is_private AND t.tracked_at >= m.start AND t.tracked_at < m.stop
    AND (pz.hide_until IS NULL OR pz.hide_until <= now()))
SELECT (SELECT to_char(start, 'YYYY-MM-DD') FROM m) AS month_start,
  (SELECT count(*) FROM part) AS participants,
  count(*) FILTER (WHERE mo = 'this') AS results,
  count(*) FILTER (WHERE mo = 'this' AND finished_at >= (SELECT start FROM m)) AS results_finished_in_month,
  count(DISTINCT player_id) FILTER (WHERE mo = 'this') AS puzzlers,
  count(DISTINCT puzzle_id) FILTER (WHERE mo = 'this') AS puzzles,
  sum(pieces_count) FILTER (WHERE mo = 'this') AS pieces,
  round(sum(seconds_to_solve) FILTER (WHERE mo = 'this') / 3600.0) AS hours,
  count(DISTINCT lower(country)) FILTER (WHERE mo = 'this' AND country IS NOT NULL AND country <> '') AS countries,
  count(*) FILTER (WHERE mo = 'year_ago') AS results_year_ago,
  count(DISTINCT player_id) FILTER (WHERE mo = 'year_ago') AS puzzlers_year_ago,
  (SELECT count(*) FROM player, m WHERE registered_at >= m.start AND registered_at < m.stop AND NOT is_private) AS new_puzzlers,
  (SELECT count(*) FROM player_moment pm JOIN player pl ON pl.id = pm.player_id, m
     WHERE pm.type = 'personal_best' AND pm.occurred_at >= m.start AND pm.occurred_at < m.stop AND NOT pl.is_private) AS personal_bests
FROM t;
