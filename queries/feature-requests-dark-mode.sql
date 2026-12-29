-- The public feature requests for dark mode filed the day before it went live (28 Dec 2026, Prague time): titles and
-- times only, no authors. Private profiles are left out.
SELECT f.title,
       to_char((f.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Europe/Prague', 'FMDay HH24:MI') AS asked
FROM feature_request f
JOIN player p ON p.id = f.author_id
WHERE f.title ILIKE 'dark mode%' AND NOT p.is_private AND NOT p.is_admin
  AND f.created_at >= '2026-12-28' AND f.created_at < '2026-12-29'
ORDER BY f.created_at
LIMIT 5;
