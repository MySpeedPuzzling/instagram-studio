-- Christmas thank-you 2026: what puzzlers gave MSP this year (calendar year, so far). Ideas = feature requests (page opened
-- 24 Mar 2026) and the ones already completed; votes on ideas; puzzles added to the library and approved; approved fixes to
-- puzzle pages (sent by players only, never the internal API). Admins and private profiles excluded everywhere (admins are
-- "us", not "you"); hidden (embargoed) puzzles left out. Aggregates only, no names.
WITH y AS (SELECT date_trunc('year', now()) AS start),
pub AS (SELECT id FROM player WHERE NOT is_private AND NOT is_admin),
ideas AS (SELECT f.* FROM feature_request f JOIN pub ON pub.id = f.author_id, y WHERE f.created_at >= y.start),
votes AS (SELECT v.voter_id FROM feature_request_vote v JOIN pub ON pub.id = v.voter_id, y WHERE v.voted_at >= y.start),
added AS (SELECT z.added_by_user_id FROM puzzle z JOIN pub ON pub.id = z.added_by_user_id, y
          WHERE z.approved AND z.added_at >= y.start AND (z.hide_until IS NULL OR z.hide_until <= now())),
fixes AS (SELECT c.reporter_id FROM puzzle_change_request c JOIN pub ON pub.id = c.reporter_id, y
          WHERE c.status = 'approved' AND c.source = 'player' AND c.submitted_at >= y.start)
SELECT (SELECT count(*) FROM ideas) AS ideas,
       (SELECT count(DISTINCT author_id) FROM ideas) AS idea_authors,
       (SELECT count(*) FROM ideas WHERE status = 'completed') AS ideas_built,
       (SELECT count(*) FROM votes) AS votes,
       (SELECT count(DISTINCT voter_id) FROM votes) AS voters,
       (SELECT count(*) FROM added) AS puzzles_added,
       (SELECT count(DISTINCT added_by_user_id) FROM added) AS adders,
       (SELECT count(*) FROM fixes) AS fixes,
       (SELECT count(DISTINCT reporter_id) FROM fixes) AS fixers;
