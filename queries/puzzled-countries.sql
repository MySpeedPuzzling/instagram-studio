-- "Puzzled 2026" personalities by country: each country's share of a type and how far it is over the community's share
-- (lift). Same pick as puzzled-personalities.sql (the app's rule). Aggregate only, countries with 100+ puzzlers who
-- have a personality, 15+ puzzlers of the type. Private profiles are excluded from every number returned.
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
c AS (SELECT pl.country, kind, count(*) AS n FROM picked JOIN player pl ON pl.id = person_id WHERE pl.country IS NOT NULL GROUP BY 1, 2),
t AS (SELECT country, sum(n) AS total FROM c GROUP BY 1 HAVING sum(n) >= 100),
a AS (SELECT kind, count(*)::numeric / (SELECT count(*) FROM picked) AS share FROM picked GROUP BY 1)
SELECT c.country, t.total AS puzzlers, c.kind, c.n, round(100.0 * c.n / t.total, 1) AS pct, round(100 * a.share, 1) AS community_pct,
  round(c.n / t.total / a.share, 2) AS lift
FROM c JOIN t USING (country) JOIN a USING (kind) WHERE c.n >= 15 ORDER BY lift DESC;
