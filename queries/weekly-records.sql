-- The Weekly Numbers: solo records that fell last full ISO week. A record = the fastest solo time on a puzzle on MSP;
-- it fell when a time finished last week beat every earlier one. Counted only on puzzles that at least 20 different
-- puzzlers had solved solo before the week (on a puzzle with 2 solvers any time is a "record"); all_broken counts every
-- puzzle for reference. Rows: the best-known puzzles whose record fell (most earlier solvers first), new and previous
-- record, and who set it, only when that puzzler may be featured (public profile, not ranking-opted-out; do-not-feature
-- in code). Suspicious results, private profiles (player.is_private, 2026-10-13), embargoed puzzles excluded; times
-- logged during the week only (tracked_at), as for the fastest boards.
WITH w AS (SELECT date_trunc('week', now()) - interval '7 days' AS start, date_trunc('week', now()) AS stop),
wk AS (
  SELECT DISTINCT ON (t.puzzle_id) t.puzzle_id, t.seconds_to_solve AS seconds, t.player_id
  FROM puzzle_solving_time t JOIN player pl ON pl.id = t.player_id JOIN puzzle pz ON pz.id = t.puzzle_id, w
  WHERE NOT t.suspicious AND NOT pl.is_private AND t.puzzling_type = 'solo' AND t.seconds_to_solve > 0
    AND t.tracked_at >= w.start AND t.finished_at >= w.start AND t.finished_at < w.stop
    AND (pz.hide_until IS NULL OR pz.hide_until <= now())
  ORDER BY t.puzzle_id, t.seconds_to_solve),
prev AS (
  SELECT t.puzzle_id, min(t.seconds_to_solve) AS seconds, count(DISTINCT t.player_id) AS solvers
  FROM puzzle_solving_time t JOIN player pl ON pl.id = t.player_id JOIN wk USING (puzzle_id), w
  WHERE NOT t.suspicious AND NOT pl.is_private AND t.puzzling_type = 'solo' AND t.seconds_to_solve > 0 AND t.finished_at < w.start
  GROUP BY t.puzzle_id),
broken AS (SELECT wk.*, prev.seconds AS prev_seconds, prev.solvers FROM wk JOIN prev USING (puzzle_id) WHERE wk.seconds < prev.seconds),
totals AS (SELECT count(*) FILTER (WHERE solvers >= 20) AS broken, count(*) AS all_broken FROM broken)
SELECT totals.broken, totals.all_broken, b.puzzle_id, pz.name AS puzzle, m.name AS brand, pz.pieces_count AS pieces, b.solvers,
  b.seconds, b.prev_seconds, p.id AS player_id, p.name AS player, upper(p.country) AS country,
  CASE WHEN n.handle ~ '^[A-Za-z0-9._]{1,30}$' THEN n.handle END AS ig_handle,
  CASE WHEN pz.hide_image_until IS NULL OR pz.hide_image_until <= now() THEN pz.image END AS image
FROM totals LEFT JOIN broken b ON b.solvers >= 20
LEFT JOIN puzzle pz ON pz.id = b.puzzle_id LEFT JOIN manufacturer m ON m.id = pz.manufacturer_id
LEFT JOIN player p ON p.id = b.player_id AND NOT p.is_private AND NOT p.ranking_opted_out
LEFT JOIN LATERAL (SELECT regexp_replace(regexp_replace(regexp_replace(TRIM(BOTH '@ ' FROM TRIM(coalesce(p.instagram, ''))),
  '^(https?://)?(www\.)?instagram\.com/', '', 'i'), '\?.*$', ''), '/+$', '') AS handle) n ON true
ORDER BY b.solvers DESC NULLS LAST
LIMIT 8;
