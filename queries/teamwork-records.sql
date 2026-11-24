-- "2 puzzlers, not 2x faster" (2026-11-24, owner: compare medians with records): the fastest logged time per piece
-- count (500, 1000) and group size (1–4 puzzlers), with its puzzle (box shown next to its own record). Anonymous: no
-- player or line-up is named. Suspicious results excluded; the logging player and every registered member must be
-- public (player.is_private) and not ranking-opted-out (records rank players); embargoed puzzles and images excluded.
WITH r AS (
  SELECT p.pieces_count AS pieces,
         coalesce(t.puzzlers_count, CASE t.puzzling_type WHEN 'solo' THEN 1 WHEN 'duo' THEN 2 END) AS size,
         t.seconds_to_solve AS s, t.first_attempt, t.unboxed, t.finished_at::date AS finished_on,
         p.name AS puzzle, m.name AS brand, p.image, p.image_ratio
  FROM puzzle_solving_time t
  JOIN puzzle p ON p.id = t.puzzle_id AND p.pieces_count IN (500, 1000) AND (p.hide_until IS NULL OR p.hide_until <= now())
       AND p.image IS NOT NULL AND (p.hide_image_until IS NULL OR p.hide_image_until <= now())
  JOIN manufacturer m ON m.id = p.manufacturer_id
  JOIN player pl ON pl.id = t.player_id AND NOT pl.is_private AND NOT pl.ranking_opted_out
  WHERE NOT t.suspicious AND t.seconds_to_solve > 0
    AND NOT EXISTS (SELECT 1 FROM puzzling_team_member tm JOIN player p2 ON p2.id = tm.player_id
                    WHERE tm.team_id = t.puzzling_team_id AND (p2.is_private OR p2.ranking_opted_out))),
k AS (SELECT r.*, row_number() OVER (PARTITION BY pieces, size ORDER BY s, finished_on) AS rk FROM r WHERE size BETWEEN 1 AND 4)
SELECT pieces, size, s, first_attempt, unboxed, finished_on, puzzle, brand, image, image_ratio FROM k WHERE rk = 1 ORDER BY 1, 2;
