-- "Dear Santa" (Christmas sequel to the pile of shame, 2026-12-17): the unsolved pile before Christmas. Same rules as
-- shelf-shame-totals: all collections, private ones included (owner 2026-11-12: aggregates that name nobody); private
-- profiles never count; suspicious results don't count as solved; unsolved = the owner has no result for it. Aggregate only.
-- Christmas puzzles = title match as in christmas-quiz. Wish list = wishes of the same puzzlers who have a pile.
-- 'letter' = the cover: the biggest pile whose owner has a small wish list, 10 to 40 (owner, 17 Dec: 662 more was too much to
-- relate to), only when BOTH lists are
-- public on the profile (unsolved puzzles + wish list): two numbers about one person never come from a private list. Never named.
-- Collections exist since 5 Dec 2025, so "added around last Christmas" mixes gifts with people listing old shelves.
WITH ci AS (
  SELECT c.player_id, c.puzzle_id, min(c.added_at) AS added FROM collection_item c JOIN player pl ON pl.id = c.player_id
  WHERE NOT pl.is_private GROUP BY 1, 2),
solved AS (SELECT t.player_id, t.puzzle_id, min(coalesce(t.finished_at, t.tracked_at)) AS d
  FROM puzzle_solving_time t JOIN ci USING (player_id, puzzle_id) WHERE NOT t.suspicious GROUP BY 1, 2),
x AS (SELECT ci.*, s.d, s.player_id IS NULL AS unsolved, p.pieces_count,
        p.name ~* '\m(christmas|xmas|santa|santas|advent|nativity|weihnacht\w*|noel)\M' AND p.name !~* 'nightmare before' AS xmas
  FROM ci JOIN puzzle p ON p.id = ci.puzzle_id LEFT JOIN solved s USING (player_id, puzzle_id)),
per AS (SELECT player_id, count(*) FILTER (WHERE unsolved) AS n, count(*) FILTER (WHERE unsolved AND xmas) AS nx FROM x GROUP BY 1),
w AS (SELECT w.player_id, count(DISTINCT w.puzzle_id) AS wishes FROM wish_list_item w JOIN player pl ON pl.id = w.player_id WHERE NOT pl.is_private GROUP BY 1)
SELECT 'all' AS fact, count(*)::text AS a, count(*) FILTER (WHERE unsolved)::text AS b, count(DISTINCT player_id)::text AS c, '' AS d FROM x
UNION ALL SELECT 'christmas', count(*)::text, count(*) FILTER (WHERE unsolved)::text, count(DISTINCT player_id) FILTER (WHERE unsolved)::text, coalesce(sum(pieces_count) FILTER (WHERE unsolved), 0)::text FROM x WHERE xmas
UNION ALL SELECT 'last_christmas_cohort', count(*)::text, count(*) FILTER (WHERE unsolved)::text, count(DISTINCT player_id)::text, count(*) FILTER (WHERE unsolved OR d >= added - interval '1 day')::text FROM x WHERE added >= '2025-12-24' AND added < '2026-01-07'
UNION ALL SELECT 'last_christmas_cohort_active_listing_under_20', count(*)::text, count(*) FILTER (WHERE unsolved)::text, count(DISTINCT player_id)::text, '' FROM (
  SELECT *, count(*) OVER (PARTITION BY player_id) AS k FROM x WHERE added >= '2025-12-24' AND added < '2026-01-07') z WHERE k <= 20
UNION ALL SELECT 'added_last_30d', count(*)::text, count(*) FILTER (WHERE unsolved)::text, count(DISTINCT player_id)::text, '' FROM x WHERE added >= now() - interval '30 days'
UNION ALL SELECT 'pile_sizes ' || k, count(*) FILTER (WHERE n >= k)::text, count(*) FILTER (WHERE n > 0)::text, '', '' FROM per, (VALUES (1), (2), (5), (10), (12), (24), (25), (50), (100), (365)) v(k) GROUP BY k
UNION ALL SELECT 'pile_and_wishes', count(*)::text, count(*) FILTER (WHERE w.wishes > 0)::text, coalesce(sum(w.wishes), 0)::text, round((percentile_cont(0.5) WITHIN GROUP (ORDER BY w.wishes) FILTER (WHERE w.wishes > 0))::numeric)::text FROM per LEFT JOIN w USING (player_id) WHERE per.n > 0
UNION ALL SELECT 'biggest_pile', max(n)::text, '', '', '' FROM per
UNION ALL SELECT 'wishes_total', count(*)::text, sum(wishes)::text, '', '' FROM w
UNION ALL (SELECT 'letter', per.n::text, w.wishes::text, '', '' FROM per JOIN w USING (player_id) JOIN player pl ON pl.id = per.player_id
  WHERE pl.unsolved_puzzles_visibility = 'public' AND pl.wish_list_visibility = 'public' AND w.wishes BETWEEN 10 AND 40 ORDER BY per.n DESC LIMIT 1)
UNION ALL SELECT 'top10_piles_with_wishes', count(*)::text, count(*) FILTER (WHERE wishes > 0)::text, sum(wishes)::text, '' FROM (SELECT per.n, w.wishes FROM per LEFT JOIN w USING (player_id) ORDER BY per.n DESC LIMIT 10) t;
