-- Puzzles out on loan right now (app launch, lending angle): anonymous totals only, no names, no single loan.
-- Private profiles out (player.is_private). The feature started in Dec 2025, so "over a year" can only be its first days.
SELECT count(*) AS lent_out,
       count(DISTINCT l.owner_player_id) AS owners,
       count(*) FILTER (WHERE l.lent_at < now() - interval '180 days') AS over_180_days,
       percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM now() - l.lent_at) / 86400)::int AS median_days,
       min(l.lent_at)::date AS since
FROM lent_puzzle l
JOIN player p ON p.id = l.owner_player_id AND NOT p.is_private;
