-- "Dear Santa" (2026-12-17): the boxes on the slides. kind 'wish' = puzzles on the most wish lists; kind 'xmas' = Christmas
-- puzzles (title match as in shelf-santa) that most of their owners have never logged a solve for, at least 15 owners;
-- kind 'pile' = puzzles with the most owners who haven't solved them. Aggregate only, all collections and wish lists
-- counted, nobody named (owner 2026-11-12); private profiles, embargoed puzzles and hidden images excluded. n = wishers or unsolved owners, of = owners.
WITH ok AS (
  SELECT p.id, p.name, m.name AS brand, p.pieces_count, p.image, p.image_ratio,
    p.name ~* '\m(christmas|xmas|santa|santas|advent|nativity|weihnacht\w*|noel)\M' AND p.name !~* 'nightmare before' AS xmas
  FROM puzzle p JOIN manufacturer m ON m.id = p.manufacturer_id
  WHERE (p.hide_until IS NULL OR p.hide_until <= now()) AND p.image IS NOT NULL AND (p.hide_image_until IS NULL OR p.hide_image_until <= now())),
ci AS (SELECT DISTINCT c.player_id, c.puzzle_id FROM collection_item c JOIN player pl ON pl.id = c.player_id WHERE NOT pl.is_private),
solved AS (SELECT DISTINCT t.player_id, t.puzzle_id FROM puzzle_solving_time t JOIN ci USING (player_id, puzzle_id) WHERE NOT t.suspicious),
own AS (SELECT ci.puzzle_id, count(*) AS owners, count(*) FILTER (WHERE s.player_id IS NULL) AS uns FROM ci LEFT JOIN solved s USING (player_id, puzzle_id) GROUP BY 1),
wish AS (SELECT w.puzzle_id, count(DISTINCT w.player_id) AS wishers FROM wish_list_item w JOIN player pl ON pl.id = w.player_id WHERE NOT pl.is_private GROUP BY 1)
(SELECT 'wish' AS kind, ok.name AS puzzle, ok.brand, ok.pieces_count AS pieces, wish.wishers AS n, coalesce(own.owners, 0) AS "of", ok.image, ok.image_ratio
 FROM wish JOIN ok ON ok.id = wish.puzzle_id LEFT JOIN own ON own.puzzle_id = ok.id ORDER BY wish.wishers DESC, ok.name LIMIT 8)
UNION ALL (SELECT 'xmas', ok.name, ok.brand, ok.pieces_count, own.uns, own.owners, ok.image, ok.image_ratio
 FROM own JOIN ok ON ok.id = own.puzzle_id WHERE ok.xmas AND own.owners >= 15 ORDER BY own.uns DESC, ok.name LIMIT 12)
UNION ALL (SELECT 'pile', ok.name, ok.brand, ok.pieces_count, own.uns, own.owners, ok.image, ok.image_ratio
 FROM own JOIN ok ON ok.id = own.puzzle_id WHERE NOT ok.xmas ORDER BY own.uns DESC, ok.name LIMIT 60);
