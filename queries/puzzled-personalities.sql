-- "Puzzled 2026" personalities across the community: the same rule as the app (PersonalityCalculator: each of eight
-- habits ranked with percent_rank over everybody with 5+ solves in 2026; the highest wins, ties in the case order),
-- then what each type's year looks like. Aggregate only.
-- The distribution holds everybody, as in the app; private profiles are excluded from every number returned.
-- Shares are medians of the type's puzzlers ("the typical Explorer"); the 'all' row is everybody with a type.
-- 500-piece time = median over the type's puzzlers of each puzzler's own median (their best solo time per puzzle).
WITH base AS (
  SELECT t.id, t.player_id, t.team, t.puzzle_id, p.manufacturer_id, p.pieces_count, coalesce(t.finished_at, t.tracked_at) AS solved_on,
         t.finished_at_precision, t.seconds_to_solve, t.unboxed, t.puzzling_type, t.competition_id, t.competition_series_id,
         t.relay_result_id, (t.created_via IS NOT DISTINCT FROM 'event_import') AS imported
  FROM puzzle_solving_time t JOIN puzzle p ON p.id = t.puzzle_id
  WHERE NOT t.suspicious AND t.pieces_placed IS NULL
    AND coalesce(t.finished_at, t.tracked_at) >= '2026-01-01' AND coalesce(t.finished_at, t.tracked_at) < '2027-01-01'
    AND (p.hide_until IS NULL OR p.hide_until <= now())),
pr AS MATERIALIZED (
  SELECT b.player_id AS person_id, b.* FROM base b WHERE b.player_id IS NOT NULL
  UNION ALL
  SELECT mp.id, b.* FROM base b CROSS JOIN LATERAL json_array_elements(b.team -> 'puzzlers') AS m(value)
  JOIN player mp ON mp.id = (m.value ->> 'player_id')::uuid
  WHERE b.team IS NOT NULL AND mp.id IS DISTINCT FROM b.player_id),
h AS (
  SELECT person_id, count(*) AS solves, count(DISTINCT manufacturer_id) AS brands,
    coalesce(round(avg((extract(isodow FROM solved_on) >= 6)::int) FILTER (WHERE finished_at_precision IS NULL), 6), 0) AS weekender,
    round(count(DISTINCT manufacturer_id)::numeric / sqrt(count(*)::numeric), 6) AS explorer,
    round(avg((competition_id IS NOT NULL OR competition_series_id IS NOT NULL)::int), 6) AS event_regular,
    round(avg(coalesce(unboxed, false)::int), 6) AS no_peeking,
    round(avg((puzzling_type <> 'solo')::int), 6) AS team_player,
    coalesce(round(avg((seconds_to_solve IS NULL AND relay_result_id IS NULL)::int) FILTER (WHERE NOT imported), 6), 0) AS zen,
    count(DISTINCT date_trunc('month', solved_on)) FILTER (WHERE finished_at_precision IS DISTINCT FROM 'year') AS steady,
    round(avg((pieces_count >= 1000)::int), 6) AS marathoner
  FROM pr GROUP BY person_id HAVING count(*) >= 5),
r AS (
  SELECT h.*, percent_rank() OVER (ORDER BY weekender) AS p1, percent_rank() OVER (ORDER BY explorer) AS p2,
    CASE WHEN event_regular > 0 THEN percent_rank() OVER (ORDER BY event_regular) ELSE 0 END AS p3,
    CASE WHEN no_peeking > 0 THEN percent_rank() OVER (ORDER BY no_peeking) ELSE 0 END AS p4,
    CASE WHEN team_player > 0 THEN percent_rank() OVER (ORDER BY team_player) ELSE 0 END AS p5,
    CASE WHEN zen > 0 THEN percent_rank() OVER (ORDER BY zen) ELSE 0 END AS p6,
    percent_rank() OVER (ORDER BY steady) AS p7,
    CASE WHEN marathoner > 0 THEN percent_rank() OVER (ORDER BY marathoner) ELSE 0 END AS p8
  FROM h),
picked AS (
  SELECT r.*, (ARRAY['weekender','explorer','event_regular','no_peeking','team_player','zen','steady','marathoner'])
    [array_position(ARRAY[p1,p2,p3,p4,p5,p6,p7,p8], greatest(p1,p2,p3,p4,p5,p6,p7,p8))] AS kind
  FROM r JOIN player pl ON pl.id = r.person_id WHERE NOT pl.is_private),
best500 AS (
  SELECT person_id, puzzle_id, min(seconds_to_solve) AS s FROM pr
  WHERE puzzling_type = 'solo' AND pieces_count = 500 AND seconds_to_solve > 0 AND NOT imported GROUP BY 1, 2),
speed AS (SELECT person_id, percentile_cont(0.5) WITHIN GROUP (ORDER BY s) AS med FROM best500 GROUP BY 1 HAVING count(*) >= 3)
SELECT coalesce(kind, 'all') AS kind, count(*) AS puzzlers, sum(solves) AS solves,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY solves) AS median_solves,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY brands) AS median_brands,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY steady) AS median_months,
  count(s.med) AS timed_500_puzzlers, round((percentile_cont(0.5) WITHIN GROUP (ORDER BY s.med))::numeric / 60, 1) AS median_500_min,
  round(100 * (percentile_cont(0.5) WITHIN GROUP (ORDER BY weekender))::numeric, 1) AS weekend_pct,
  round(100 * (percentile_cont(0.5) WITHIN GROUP (ORDER BY event_regular))::numeric, 1) AS event_pct,
  round(100 * (percentile_cont(0.5) WITHIN GROUP (ORDER BY no_peeking))::numeric, 1) AS unboxed_pct,
  round(100 * (percentile_cont(0.5) WITHIN GROUP (ORDER BY team_player))::numeric, 1) AS group_pct,
  round(100 * (percentile_cont(0.5) WITHIN GROUP (ORDER BY zen))::numeric, 1) AS no_clock_pct,
  round(100 * (percentile_cont(0.5) WITHIN GROUP (ORDER BY marathoner))::numeric, 1) AS big_pct
FROM picked LEFT JOIN speed s USING (person_id)
GROUP BY ROLLUP (kind) ORDER BY count(*) DESC;
