-- Piece clubs (brainstorm C4 / Piece Cruncher badge): how many puzzlers have placed 10k / 100k / 500k / 1M / 2M pieces.
-- Same rule as the app's Piece Cruncher badge (GetPlayerStatsSnapshot::totalPiecesSolved): every non-suspicious
-- finished result the player logged OR was a pair/team member of, summed by the puzzle's piece count.
-- Aggregate only. Private profiles excluded (player.is_private; owner decision 2026-10-13).
WITH part AS (
  SELECT t.id, t.player_id, t.puzzle_id FROM puzzle_solving_time t
  WHERE NOT t.suspicious AND t.pieces_placed IS NULL
  UNION
  SELECT t.id, (m ->> 'player_id')::uuid, t.puzzle_id FROM puzzle_solving_time t
  CROSS JOIN LATERAL jsonb_array_elements(t.team::jsonb -> 'puzzlers') m
  WHERE NOT t.suspicious AND t.pieces_placed IS NULL AND t.team IS NOT NULL AND m ->> 'player_id' IS NOT NULL),
pp AS (
  SELECT part.player_id, sum(p.pieces_count) AS pieces, count(*) AS solves
  FROM part JOIN puzzle p ON p.id = part.puzzle_id JOIN player pl ON pl.id = part.player_id
  WHERE NOT pl.is_private GROUP BY 1)
SELECT count(*) AS puzzlers,
  count(*) FILTER (WHERE pieces >= 10000) AS club_10k, count(*) FILTER (WHERE pieces >= 100000) AS club_100k,
  count(*) FILTER (WHERE pieces >= 250000) AS club_250k, count(*) FILTER (WHERE pieces >= 500000) AS club_500k,
  count(*) FILTER (WHERE pieces >= 1000000) AS club_1m, count(*) FILTER (WHERE pieces >= 2000000) AS club_2m,
  max(pieces) AS max_pieces, percentile_cont(0.5) WITHIN GROUP (ORDER BY pieces) AS median_pieces,
  sum(pieces) AS all_pieces
FROM pp;
