-- The Weekly Numbers: public events on MSP that took place last full ISO week (Mon–Sun), for the events slide (owner
-- 2026-11-30: last week only, no "coming up"). Public = approved, not a draft, not rejected (unapproved events stay out,
-- like non-public events everywhere). One row per event that overlaps the week; long online events (date_to more than
-- 14 days after date_from) are left out, they'd show every week.
-- msp_puzzlers = participants linked to an MSP profile, private profiles excluded (player.is_private, 2026-10-13); it is
-- NOT the whole field (most participants of imported events have no MSP link), so the slide labels it as MSP puzzlers.
-- An event somebody made to try the form ("test", "Test 2") is not an event (week 50).
-- results_rounds = rounds whose results are published on MSP (winners only when > 0; none in week 48).
WITH w AS (SELECT date_trunc('week', now()) - interval '7 days' AS start, date_trunc('week', now()) AS stop)
SELECT c.id AS competition_id, c.name, upper(c.location_country_code) AS country, c.location, c.is_online,
  c.date_from::date AS date_from, coalesce(c.date_to, c.date_from)::date AS date_to, c.logo,
  (SELECT count(*) FROM competition_participant cp LEFT JOIN player pl ON pl.id = cp.player_id
    WHERE cp.competition_id = c.id AND cp.deleted_at IS NULL AND cp.player_id IS NOT NULL AND NOT coalesce(pl.is_private, false)) AS msp_puzzlers,
  (SELECT count(*) FROM competition_round r WHERE r.competition_id = c.id AND r.results_published_at IS NOT NULL) AS results_rounds
FROM competition c, w
WHERE c.approved_at IS NOT NULL AND NOT c.is_draft AND c.rejected_at IS NULL
  AND c.name !~* '^\s*test(ing)?( event)?\s*\d*\s*$'
  AND c.date_from < w.stop AND coalesce(c.date_to, c.date_from) >= w.start
  AND coalesce(c.date_to, c.date_from) <= c.date_from + interval '14 days'
ORDER BY msp_puzzlers DESC, c.date_from, c.name
LIMIT 12;
