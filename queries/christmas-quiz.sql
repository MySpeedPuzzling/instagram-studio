-- Christmas quiz / "when does your Christmas start?" (brainstorm 2026-12-17): aggregate facts about Christmas-titled
-- puzzles (title match, stricter than bs-seasonal-themes: no winter/snow words, no "Nightmare Before Christmas").
-- Aggregate only, nobody named. Suspicious results, private profiles and embargoed puzzles excluded (CLAUDE.md data
-- rules). Solve date = coalesce(finished_at, tracked_at). Rows: fact, label, n, extra.
WITH xp AS (
  SELECT p.id, p.name, p.pieces_count, m.name AS brand
  FROM puzzle p JOIN manufacturer m ON m.id = p.manufacturer_id
  WHERE p.name ~* '\m(christmas|xmas|santa|santas|advent|nativity|weihnacht\w*|noel)\M' AND p.name !~* 'nightmare before'
    AND (p.hide_until IS NULL OR p.hide_until <= now())),
s AS (
  SELECT t.player_id, t.puzzle_id, coalesce(t.finished_at, t.tracked_at) AS d, t.seconds_to_solve AS sec,
         t.puzzling_type AS kind, t.first_attempt, t.unboxed, xp.pieces_count, xp.brand
  FROM xp JOIN puzzle_solving_time t ON t.puzzle_id = xp.id JOIN player pl ON pl.id = t.player_id
  WHERE NOT t.suspicious AND NOT pl.is_private),
firsts AS (
  SELECT player_id, extract(year FROM min(d))::int AS y, extract(month FROM min(d))::int AS m
  FROM s WHERE d >= '2025-01-01' GROUP BY player_id, extract(year FROM d))
SELECT 'catalogue' AS fact, 'christmas puzzles / brands' AS label, count(*)::text AS n, count(DISTINCT brand)::text AS extra FROM xp
UNION ALL SELECT 'solved', 'results / puzzlers', count(*)::text, count(DISTINCT player_id)::text FROM s
UNION ALL (SELECT 'brand', brand, count(*)::text, '' FROM xp GROUP BY brand ORDER BY count(*) DESC LIMIT 6)
UNION ALL SELECT 'year_month', to_char(d, 'YYYY-MM'), count(*)::text, count(DISTINCT player_id)::text FROM s WHERE d >= '2025-01-01' GROUP BY 2
UNION ALL SELECT 'first_of_year', y || '-' || lpad(m::text, 2, '0'), count(*)::text, '' FROM firsts GROUP BY 2
UNION ALL SELECT 'median_500_first_try', 'christmas', round(percentile_cont(0.5) WITHIN GROUP (ORDER BY sec)::numeric)::text, count(*)::text
  FROM s WHERE pieces_count = 500 AND kind = 'solo' AND first_attempt AND NOT unboxed AND sec > 0
UNION ALL SELECT 'group_share_pct', 'christmas', round(100.0 * count(*) FILTER (WHERE kind <> 'solo') / count(*), 1)::text, '' FROM s
UNION ALL (SELECT 'most_by_one_2026', 'different christmas puzzles', count(DISTINCT puzzle_id)::text, '' FROM s WHERE d >= '2026-01-01' GROUP BY player_id ORDER BY count(DISTINCT puzzle_id) DESC LIMIT 3)
UNION ALL SELECT 'xmas_days_2025', to_char(coalesce(t.finished_at, t.tracked_at), 'MM-DD'), count(*)::text, count(DISTINCT t.player_id)::text
  FROM puzzle_solving_time t JOIN player pl ON pl.id = t.player_id
  WHERE NOT t.suspicious AND NOT pl.is_private AND coalesce(t.finished_at, t.tracked_at) >= '2025-12-18' AND coalesce(t.finished_at, t.tracked_at) < '2026-01-02' GROUP BY 2
UNION ALL SELECT 'xmas_day_2025_split', kind, n::text, '' FROM (SELECT t.puzzling_type AS kind, count(*) AS n
  FROM puzzle_solving_time t JOIN player pl ON pl.id = t.player_id
  WHERE NOT t.suspicious AND NOT pl.is_private AND coalesce(t.finished_at, t.tracked_at) >= '2025-12-25' AND coalesce(t.finished_at, t.tracked_at) < '2025-12-26' GROUP BY 1) z
ORDER BY 1, 2;
