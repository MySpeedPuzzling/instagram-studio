-- The Weekly Numbers: public events on MSP that took place last full ISO week (Mon–Sun), for the events slide (owner
-- 2026-11-30: last week only, no "coming up"). Public = approved, not a draft, not rejected; an edition of a series
-- inherits the series' approval, as in the app (week 52: until then only stand-alone events counted, so Euro Jigsaw Jam
-- and The Puzzle Guzzle were missing). One row per event that overlaps the week; long online events (date_to more than
-- 14 days after date_from) are left out, they'd show every week.
-- A series with times in the week but no edition in it yet (Euro Jigsaw Jam: times are logged to the series, editions
-- are matched later) gets one row, dated by the first and last finish day of those times.
-- msp_puzzlers = players linked as participants or with a time logged to the event in the week (registered teammates
-- included), private profiles excluded (player.is_private, 2026-10-13); it is NOT the whole field, so the slide labels
-- it as MSP puzzlers.
-- An event somebody made to try the form ("test", "Test 2") is not an event (week 50).
-- results_rounds = rounds whose results are published on MSP (winners only when > 0; none in week 48).
WITH w AS (SELECT date_trunc('week', now()) - interval '7 days' AS start, date_trunc('week', now()) AS stop),
times AS (
  SELECT t.competition_id, coalesce(t.competition_series_id, c.series_id) AS series_id, t.finished_at::date AS day,
    nullif(e.p->>'player_id', '')::uuid AS pid
  FROM puzzle_solving_time t LEFT JOIN competition c ON c.id = t.competition_id CROSS JOIN w,
  LATERAL jsonb_array_elements(CASE WHEN t.team IS NULL THEN jsonb_build_array(jsonb_build_object('player_id', t.player_id))
    ELSE t.team::jsonb->'puzzlers' END) AS e(p)
  WHERE (t.competition_id IS NOT NULL OR t.competition_series_id IS NOT NULL) AND NOT t.suspicious
    AND t.finished_at >= w.start AND t.finished_at < w.stop),
pub AS (
  SELECT x.* FROM times x LEFT JOIN player pl ON pl.id = x.pid WHERE x.pid IS NOT NULL AND NOT coalesce(pl.is_private, false)),
ed AS (
  SELECT c.id AS competition_id, c.series_id, c.name, upper(coalesce(c.location_country_code, cs.location_country_code)) AS country, c.location, c.is_online,
    c.date_from::date AS date_from, coalesce(c.date_to, c.date_from)::date AS date_to, coalesce(c.logo, cs.logo) AS logo,
    (SELECT count(DISTINCT u.pid) FROM (
        SELECT cp.player_id AS pid FROM competition_participant cp LEFT JOIN player pl ON pl.id = cp.player_id
          WHERE cp.competition_id = c.id AND cp.deleted_at IS NULL AND cp.player_id IS NOT NULL AND NOT coalesce(pl.is_private, false)
        UNION ALL SELECT pub.pid FROM pub WHERE pub.competition_id = c.id) u) AS msp_puzzlers,
    (SELECT count(*) FROM competition_round r WHERE r.competition_id = c.id AND r.results_published_at IS NOT NULL) AS results_rounds
  FROM competition c LEFT JOIN competition_series cs ON cs.id = c.series_id, w
  WHERE NOT c.is_draft AND c.rejected_at IS NULL
    AND (c.approved_at IS NOT NULL OR (cs.approved_at IS NOT NULL AND cs.rejected_at IS NULL AND NOT cs.is_draft))
    AND c.name !~* '^\s*test(ing)?( event)?\s*\d*\s*$'
    AND c.date_from < w.stop AND coalesce(c.date_to, c.date_from) >= w.start
    AND coalesce(c.date_to, c.date_from) <= c.date_from + interval '14 days'),
loose AS (
  SELECT NULL::uuid AS competition_id, cs.id AS series_id, cs.name, upper(cs.location_country_code) AS country, cs.location, cs.is_online,
    min(pub.day) AS date_from, max(pub.day) AS date_to, cs.logo, count(DISTINCT pub.pid) AS msp_puzzlers, 0::bigint AS results_rounds
  FROM pub JOIN competition_series cs ON cs.id = pub.series_id
  WHERE pub.competition_id IS NULL AND cs.approved_at IS NOT NULL AND cs.rejected_at IS NULL AND NOT cs.is_draft
    AND NOT EXISTS (SELECT 1 FROM ed WHERE ed.series_id = cs.id)
  GROUP BY cs.id)
SELECT competition_id, series_id, name, country, location, is_online, date_from, date_to, logo, msp_puzzlers, results_rounds
FROM (SELECT * FROM ed UNION ALL SELECT * FROM loose) e
ORDER BY msp_puzzlers DESC, date_from, name
LIMIT 12;
