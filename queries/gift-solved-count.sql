-- Gift voucher Reel (2026-12-10, "the shake test"): how many different puzzles an active puzzler has already solved,
-- for the line "good luck finding one they don't have". Active = logged a solve finished in the last 365 days.
-- Counts distinct puzzles from the puzzler's own results plus pair/team results they were a registered member of (team json, as monthly-totals).
-- Embargoed puzzles excluded.
-- Private profiles excluded (player.is_private), suspicious results excluded. Aggregate only.
WITH r AS (
  SELECT nullif(e.mb->>'player_id', '')::uuid AS player_id, t.puzzle_id, t.finished_at
  FROM puzzle_solving_time t JOIN puzzle pz ON pz.id = t.puzzle_id,
  LATERAL jsonb_array_elements(CASE WHEN t.team IS NULL THEN jsonb_build_array(jsonb_build_object('player_id', t.player_id))
    ELSE t.team::jsonb->'puzzlers' END) AS e(mb)
  WHERE NOT t.suspicious AND (pz.hide_until IS NULL OR pz.hide_until <= now())),
per AS (
  SELECT r.player_id, count(DISTINCT r.puzzle_id) AS puzzles, max(r.finished_at) AS last_finish
  FROM r JOIN player pl ON pl.id = r.player_id WHERE NOT pl.is_private GROUP BY 1),
act AS (SELECT * FROM per WHERE last_finish >= now() - interval '365 days')
SELECT count(*) AS active_puzzlers,
       percentile_disc(0.5) WITHIN GROUP (ORDER BY puzzles) AS median_puzzles,
       round(avg(puzzles), 1) AS avg_puzzles,
       count(*) FILTER (WHERE puzzles >= 100) AS with_100_plus,
       count(*) FILTER (WHERE puzzles >= 500) AS with_500_plus,
       count(*) FILTER (WHERE puzzles >= 1000) AS with_1000_plus,
       max(puzzles) AS max_puzzles
FROM act;
