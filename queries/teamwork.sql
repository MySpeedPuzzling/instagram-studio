-- "2 puzzlers, not 2x faster" (funny fact, 2026-11-24): how much faster pairs and teams are than one puzzler alone.
-- MSP's own median rule: each puzzler's best solo time on a puzzle counts once (as puzzle_statistics.median_time_solo),
-- and each line-up's best group time on a puzzle counts once (pairs and teams by line-up: puzzling_team_id, else the
-- logging player). Group size = puzzlers_count (pairs 2, teams 3+); teams of 5+ are too thin and stay out.
-- Rows (kind):
--   ladder:   per piece count (500, 1000) and group size (1–4): ratio = median over line-up × puzzle of (line-up best /
--             that puzzle's solo median, public bests), on puzzles with >= 30 public solo puzzlers; n, puzzles.
--             ratio_comp / ratio_home: the same with and without competition results (check, not shown).
--   same:     the same puzzlers, 500 pc, first attempts: each puzzler's median pair time / median solo time
--             (logging player, >= 5 of each); share of puzzlers slower together.
--   example:  the cover puzzle, Ravensburger's Kitten in a Cup (500; owner pick 2026-11-24: the most-paired puzzle, London
--             Postcard, is on every post), >= 100 solo puzzlers and >= 50 pair line-ups; its own public solo and pair medians.
-- Aggregate only. Private profiles excluded (player.is_private), suspicious results excluded, embargoed puzzles and
-- images excluded.
WITH pz AS (
  SELECT p.id, p.pieces_count FROM puzzle p
  WHERE p.pieces_count IN (500, 1000) AND (p.hide_until IS NULL OR p.hide_until <= now())),
r AS (
  SELECT t.puzzle_id, pz.pieces_count, t.player_id, t.puzzling_team_id, t.seconds_to_solve AS s, t.first_attempt,
         (t.competition_round_id IS NOT NULL OR t.competition_id IS NOT NULL) AS comp,
         coalesce(t.puzzlers_count, CASE t.puzzling_type WHEN 'solo' THEN 1 WHEN 'duo' THEN 2 END) AS size,
         t.puzzling_type
  FROM puzzle_solving_time t JOIN pz ON pz.id = t.puzzle_id
  JOIN player pl ON pl.id = t.player_id AND NOT pl.is_private
  WHERE NOT t.suspicious AND t.seconds_to_solve > 0),
solo_best AS (SELECT puzzle_id, player_id, min(s) AS s FROM r WHERE size = 1 AND puzzling_type = 'solo' GROUP BY 1, 2),
solo_med AS (
  SELECT puzzle_id, count(*) AS puzzlers, percentile_cont(0.5) WITHIN GROUP (ORDER BY s) AS m
  FROM solo_best GROUP BY 1 HAVING count(*) >= 30),
grp AS (
  SELECT r.puzzle_id, r.pieces_count, r.size, coalesce(r.puzzling_team_id::text, r.player_id::text) AS lineup,
         min(r.s) AS s, bool_or(r.comp) AS comp
  FROM r WHERE r.size BETWEEN 2 AND 4 AND r.puzzling_type IN ('duo', 'team') GROUP BY 1, 2, 3, 4),
ladder AS (
  SELECT g.pieces_count, g.size, count(*) AS n, count(DISTINCT g.puzzle_id) AS puzzles,
         percentile_cont(0.5) WITHIN GROUP (ORDER BY g.s / sm.m) AS ratio,
         percentile_cont(0.5) WITHIN GROUP (ORDER BY g.s / sm.m) FILTER (WHERE g.comp) AS ratio_comp,
         percentile_cont(0.5) WITHIN GROUP (ORDER BY g.s / sm.m) FILTER (WHERE NOT g.comp) AS ratio_home
  FROM grp g JOIN solo_med sm USING (puzzle_id) GROUP BY 1, 2),
base AS (
  SELECT p.pieces_count, count(*) AS puzzles, percentile_cont(0.5) WITHIN GROUP (ORDER BY sm.m) AS m
  FROM solo_med sm JOIN pz p ON p.id = sm.puzzle_id GROUP BY 1),
same AS (
  SELECT player_id,
         percentile_cont(0.5) WITHIN GROUP (ORDER BY s) FILTER (WHERE size = 1 AND puzzling_type = 'solo') AS ms,
         percentile_cont(0.5) WITHIN GROUP (ORDER BY s) FILTER (WHERE size = 2) AS md,
         count(*) FILTER (WHERE size = 1 AND puzzling_type = 'solo') AS ns, count(*) FILTER (WHERE size = 2) AS nd
  FROM r WHERE pieces_count = 500 AND first_attempt GROUP BY 1),
pair_med AS (
  SELECT puzzle_id, count(*) AS lineups, percentile_cont(0.5) WITHIN GROUP (ORDER BY s) AS m
  FROM grp WHERE size = 2 AND pieces_count = 500 GROUP BY 1 HAVING count(*) >= 50),
ex AS (
  SELECT pm.puzzle_id, pm.lineups, pm.m AS pair_m, sm.puzzlers, sm.m AS solo_m
  FROM pair_med pm JOIN solo_med sm USING (puzzle_id) JOIN puzzle p ON p.id = pm.puzzle_id JOIN manufacturer m ON m.id = p.manufacturer_id
  WHERE sm.puzzlers >= 100 AND p.name = 'Kitten in a Cup' AND m.name = 'Ravensburger'
  ORDER BY pm.lineups DESC, pm.puzzle_id LIMIT 1)
SELECT 'ladder' AS kind, l.pieces_count AS pieces, l.size, l.n, l.puzzles,
       round(l.ratio::numeric, 3) AS ratio, round(l.ratio_comp::numeric, 3) AS ratio_comp, round(l.ratio_home::numeric, 3) AS ratio_home,
       round(b.m::numeric) AS base_solo_s, b.puzzles AS base_puzzles,
       NULL::text AS puzzle, NULL::text AS brand, NULL::text AS image, NULL::numeric AS image_ratio, NULL::numeric AS solo_s, NULL::numeric AS pair_s
FROM ladder l JOIN base b USING (pieces_count)
UNION ALL
SELECT 'same', 500, 2, count(*), NULL, round((percentile_cont(0.5) WITHIN GROUP (ORDER BY md / ms))::numeric, 3),
       round(100.0 * count(*) FILTER (WHERE md > ms) / count(*), 1), NULL,
       round((percentile_cont(0.5) WITHIN GROUP (ORDER BY ms))::numeric), NULL,
       NULL, NULL, NULL, NULL, round((percentile_cont(0.5) WITHIN GROUP (ORDER BY ms))::numeric), round((percentile_cont(0.5) WITHIN GROUP (ORDER BY md))::numeric)
FROM same WHERE ns >= 5 AND nd >= 5
UNION ALL
SELECT 'example', 500, 2, ex.lineups, ex.puzzlers, round((ex.pair_m / ex.solo_m)::numeric, 3), NULL, NULL, NULL, NULL,
       p.name, m.name, p.image, p.image_ratio, round(ex.solo_m::numeric), round(ex.pair_m::numeric)
FROM ex JOIN puzzle p ON p.id = ex.puzzle_id JOIN manufacturer m ON m.id = p.manufacturer_id
WHERE p.image IS NOT NULL AND (p.hide_image_until IS NULL OR p.hide_image_until <= now())
ORDER BY 1, 2, 3;
