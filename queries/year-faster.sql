-- Did the same puzzlers get faster this year? Solo 500-piece first tries only (so repeats can't help): everybody with 10+
-- in both 2025 and 2026, their median of each year. Aggregate only. Private profiles and suspicious results excluded.
WITH f AS (
  SELECT t.player_id, t.puzzle_id, t.seconds_to_solve AS s, extract(year FROM coalesce(t.finished_at, t.tracked_at))::int AS y,
         row_number() OVER (PARTITION BY t.player_id, t.puzzle_id ORDER BY coalesce(t.finished_at, t.tracked_at), t.tracked_at) AS rn
  FROM puzzle_solving_time t JOIN puzzle p ON p.id = t.puzzle_id JOIN player pl ON pl.id = t.player_id
  WHERE NOT t.suspicious AND NOT pl.is_private AND t.puzzling_type = 'solo' AND p.pieces_count = 500 AND t.seconds_to_solve > 0
    AND t.pieces_placed IS NULL AND t.first_attempt),
m AS (SELECT player_id, y, percentile_cont(0.5) WITHIN GROUP (ORDER BY s) AS med FROM f WHERE rn = 1 GROUP BY 1, 2 HAVING count(*) >= 10)
SELECT count(*) AS puzzlers, count(*) FILTER (WHERE b.med < a.med) AS faster, round(100.0 * avg((b.med < a.med)::int), 1) AS pct_faster,
       round((percentile_cont(0.5) WITHIN GROUP (ORDER BY a.med))::numeric / 60, 1) AS median_2025_min,
       round((percentile_cont(0.5) WITHIN GROUP (ORDER BY b.med))::numeric / 60, 1) AS median_2026_min,
       round((percentile_cont(0.5) WITHIN GROUP (ORDER BY a.med - b.med))::numeric / 60, 1) AS median_gain_min
FROM m a JOIN m b USING (player_id) WHERE a.y = 2025 AND b.y = 2026;
