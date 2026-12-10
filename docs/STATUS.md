# Status and handoff

**Start here in every new Claude Code session.** Then read `docs/decisions.md` (owner decisions; they override
everything else), `editorial/standing-feedback.md` (the owner's standing rules for every post, Reel and Story) and
`docs/backlog.md` (what to do next). **Newest (Thu 10 Dec 13:02): gift voucher Reel PUBLISHED** (https://www.instagram.com/reel/DgxGzKIhcmT/, draft `2026-12-10-reel-gift`, owner in chat: "publish it now, the reel is lovely"; through the background publisher). Gift vouchers went live in the app on 9 Dec (3/6/9/12 months, from €18 for 3 months, 4 colours, e-mail delivery). Concept "the shake test" (lab GV1): "You can't surprise a puzzler. We shake every present." → 1000 pieces / Probably a cat / Already solved it (1287 active puzzlers with 100+ different puzzles, `queries/gift-solved-count.sql`) → the envelope doesn't rattle → voucher cards → "4 colours. Pick yours." → "Send this to whoever buys your presents." Paper-cut stills (Z-Image Turbo, 12 stills) + the real voucher art in code (fake code). Music GV1M (ACE-Step XL, 6 beds, 30 min with Docker off): owner picked B Christmas jazz s202; owner notes applied: no puzzler types on the colours, "From €18 for 3 months", no full music dropout under the envelope (a 6 dB `dip` cue; now standing feedback). Caption leads with "Just launched" + the URL and "link in bio" (owner adds the gift link to the bio). Checks `check-2026-12-10-reel-gift-24` Fri 11 Dec 13:02, `-48` Sat 12 Dec 13:02. **Story "The perfect gift for a puzzler doesn't exist… Wait, what?"** (owner's idea, `src/motion/story-gift.ts`, 11 s, same jazz bed, link sticker to the gift page by hand): draft `2026-12-10-story-gift` with `POSTING.md`, three-model review + Opus re-check applied (opaque card burst from the presents, 2×2 grid, snow kept off the text), waiting for the owner's OK. **Before that (Tue 8 Dec ~22:15): TV clip series C1–C6 approved, all six as Trial Reels** (six 17–30 s clips from the ČT2 footage, lab TV2, drafts `2026-12-1x-reel-tv-c*`, each ending on the MySpeedPuzzling card; non-followers only, automatic graduation; not on the grid). Published by the new **background publisher** (`com.msp-instagram.publisher`, every 10 min, no Claude: owner-approved scheduled drafts only, re-checks featured players, catches up missed slots in daytime, schedules the +24/+48 h checks itself; owner decision 8 Dec, standard for all approved posts with a time) from Thu 10 Dec 19:00 (C3, C1, C2 Sat 17:00, C4, C5, C6 Thu 17 Dec). Claude Code can be closed; the Mac must be on or wake. **Before that (Wed 9 Dec ~18:35, unattended +23 h check of the TV Reel, `content/reports/reeltv-check-24h.md`):** reach **1071 at +23.0 h = 1.29× the 2026 Reel median 829, 1.50× Owls at the same age (714)**, best Reel at this age since October; 3 comments (all warm, about the champions, replies proposed), 3 sends, 4 saves (Owls 0/0/0); watch 26.2 s of 96 s, skip 46.9 % (= animated Reels); likes 11.7 % (follower-heavy). Slowing (~15/h): on the Owls' day-2 pace ~1170 at +48 h, so the **1260 bar is a coin flip**. Followers 2731 (+1 since Tue). Night Story 434 reach (1.03× the Story median), 1 reply, 0 shares, 5 profile visits, exits 22 %; accidental Reel share never in a pull (deleted). Owner: follower split + views by source, collab accepts, night Story link taps in the app. Next `check-reeltv-48` Thu 10 Dec 19:40 (pin verdict). **Before that (Wed 9 Dec ~16:00, unattended final check of Weekly ep. 8, `content/reports/weekly8-check-48h.md`):** reach **1341 at +48.2 h = 1.21× the carousel median 1110**, 3.1× ep. 7 (433), above eps. 5/6 (840/864) and the best episode of the series (ep. 1 ended 1284): a 10-slide recap can travel, ep. 7 was a bad week (hunch, n = 1). But it came in one early burst (81 % by +16 h) and day 2 added only +49; ends ~1360–1400. **Sends 5 = 0.37 %** (send line didn't lift the rate; keep it for ep. 9, then judge), likes 4.2 % (mostly non-followers?), 0 saves, 1 follow. Week-49 Story never posted (weeks 47–49 none). **Pins kept.** No new ep. 8 comments; 1 new piece-count comment on the clubs carousel, reply proposed. No more ep. 8 checks. **Before that (Wed 9 Dec ~07:45, unattended final check of the TV teaser Stories, `content/reports/tvteasers-check-24h.md`):** reach **489 → 461 → 419** (S1 = our best Story level, 1.22× the Story median 401; **86 % reached S3**), exits 5–13 % of views (single Stories 17–25 %), back-taps 12–15 % on S2/S3 (people re-read the set-up); 0 follows, 0 shares, 2 profile visits, 5 DM replies (not readable by the check; answer proposals in the report). **TV Reel 819 reach at +12.2 h = 1.43× the Owls Reel at the same age** (= the 2026 Reel median already; on the Owls curve ~1100–1150, near the 1260 test bar), likes 11.4 % (follower-heavy), avg watch 27.4 s of 96 s, skip 46 %. Teasers helping is a hunch (n = 1, topic/length/mentions/night Story changed too). No more teaser checks. **Before that (Tue 8 Dec 19:34): the TV visit Reel is PUBLISHED** (https://www.instagram.com/reel/Dgsp8o6NooK/, draft `2026-12-08-reel-tv`, on the owner's "publish all of them" from the morning, at the 19:30 the teasers announced; preflight clean, eligibility re-checked 19:31). **The API refused the collaborators** (400 "Invalid user id" for both handles, also one at a time), so it went out without a collab; both champions are @mentioned in the caption; the owner invited both as collaborators in the app and pinned the Reel (replacing the postcard quiz). Night Story posted by the owner ~20:00: logo-wall photo of both champions ("Our way around the rule: two world champions 🏆"; own Reels share to the Story full screen only, so no Reel card), mention stickers for both, link sticker "Watch the full story 🎬" to the Reel (`content/drafts/2026-12-08-story-tv-night/`). Checks `check-reeltv-24` Wed 9 Dec 18:35, `check-reeltv-48` Thu 10 Dec 19:40 (pin verdict). **Before that (Tue 8 Dec 09:08): three teaser Stories for the TV Reel are live** (drafts `2026-12-08-story-tv-teaser-1..3`, lab TV1S, built with `lab/tv/build.ts`: silent photo Stories with slow pans and Instagram-style white text boxes, no Markéta/Tereza so the Reel keeps its twist; S3 announces "Tonight at 19:30"). The TV Reel (`2026-12-08-reel-tv`, music TV1M-M1, @ravensburgerglobal credit) goes out at **19:30** by a session timer; teaser check `check-tvteasers-24` 9 Dec 07:45. Players' eligibility re-checked 8 Dec. **Before that (Tue 8 Dec ~15:55, unattended +24 h check of ep. 8, `content/reports/weekly8-check-24h.md`):** reach **1292 at +24.1 h = 1.17× the carousel median 1103**, 3.2× ep. 7 (398), above eps. 5/6 (763/700) and the best +24 h carousel number we have (pile of shame ~1160): a 10-slide recap can still reach non-followers, ep. 7 looks like a bad week (hunch, n = 1). 588 already at +4.3 h. **Sends 5 = 0.39 %** (ep. 5 1.18 %, ep. 6 0.57 %): the send line didn't lift the rate. Likes 4.3 % (ep. 7 11.8 %) → probably mostly non-followers; 0 saves, 1 follow. **The week-49 Story was not posted** (3rd week running), so the Story isn't what brought reach back; idea: a sticker-free weekly Story through `publish.ts`. Artist-page comment thread answered; a 😍 and a no-text comment open, older replies proposed. Owner: followers vs non-followers + views by source in the app. Next `check-weekly8-48` Wed 9 Dec 16:00 (pin verdict). **Before that (Mon 7 Dec ~15:50): Weekly Numbers ep. 8 (week 49) PUBLISHED** (https://www.instagram.com/p/DgprpG9juld/; the review-app publish first failed on a refused photo tag, @ilovepuzzle_, dropped with `check-tags.ts --remove`, then published by script on the owner's OK). Checks `check-weekly8-24` Tue 8 Dec 15:55 (also the Story), `check-weekly8-48` Wed 9 Dec 16:00 (pin verdict). Story by hand tonight: `stories/story-1-sound.mp4`. Draft notes: (`content/drafts/2026-12-07-weekly-rc1/`, v2, data 7 Dec 15:08): 10 slides kept (owner: maybe the missing Story hurt ep. 7, though ep. 6 had none either and reached 964), 7110 solves / 1810 puzzlers / 658 new bests / 34 records; app news (artist pages, new search, event results first) from the app-news agent. Three-model review → one m:ss format for record gains, "no MSP times yet" instead of a dash on events, full event names, slide 10 "Records and firsts last week", Story "New bests" (was read as "PBS"), no Ctrl+K. Caption adds a send line to the puzzle partner + @ravensburgerglobal (932 chars, over the 800 target like earlier episodes). **Music BR8** (ACE-Step XL, 99 BPM so key→outro = 4 bars; 10.4 min, swap 2.2 → 11.9 GB, Docker off): 3 of 4 pass, ranked B marimba s303 first, baked as `stories/story-1-sound.mp4` pending the owner's ear (gallery /content/labs/BR8/). **Before that (Mon 7 Dec): TV visit Reel (lab TV1, ČT2 Dobré ráno, 9 Nov), cut v4 with the owner's notes**, drafted for **Tue 8 Dec ~12:00** (owner's pick; Monday stays Weekly ep. 8): `content/drafts/2026-12-08-reel-tv/` (96.3 s, Czech voices + English subtitles in the bold outlined style, collab with both champions, `reel_mode: feed`, cover at 0.5 s on the ČT logo wall, preflight clean). Built with `lab/tv/build.ts` (now: moving-viewport photo pans, switchable subtitle styles, team pill) from `content/labs/TV1/edl.json`; the end is a 5 s name reveal (`lab/tv/end.ts`: a "NO ADVERTISING" bar ripped off "MySpeedPuzzling"). **Music:** owner picked TV1M-M1 (ACE-Step XL morning-show bed, 96 BPM, fitted with `lab/music/fit.py`, mixed under the voices with the new `lab/tv/mix.py`: look-ahead ducking, lifts on the hook, VS race and end card, −14 LUFS); `reels/reel-tv.mp4` in the draft, preflight clean. Docker was quit for the run after all 6 Claude sessions said done. Plan, clip series (C1–C6, Trial Reels via `reel_mode`) and schedule: `content/labs/TV1/PLAN.md`. **Also Mon 7 Dec ~07:20, unattended weekly review (week 30 Nov–6 Dec,
`content/reports/weekly-review-2026-12-07.md`):** 4 items, no feed post Thu–Sun, monthly Story never posted. Best:
**Android testers Story, 36 replies / 45 shares** from 278 reach at +6.9 h (earlier Stories 0–2 replies). Owls Reel
850 = 1.03× the Reel median 828 (3-Reel test: Reel 1 missed 1260). **Both recaps at ~half the carousel median 1095
with the highest like rates** (ep. 7 481, monthly 587): reads as follower-only. Funny-facts carousels kept growing
(Teamwork 1610 = 1.47×, clubs 1095 = 1.00×). **Followers 2711 → 2726 (+15, ~2 a day, slowest week).** Suggestions:
ep. 8 at ~15:00 with 8 slides, a send reason and its Story (decides the recap question); the 96 s TV Reel as test
Reel 2 is risky (watch ~10–13 s whatever the length): strongest moment in the first 3 s, or count a ~30 s clip
instead; one call-to-action Story + one funny-facts carousel Wed/Thu ~19:00; drop night posts and Reel questions.
6 replies proposed (monthly ×2, ep. 7 tags, clubs import, Teamwork). **Before that (Sat 5 Dec ~01:30, unattended +48 h check of the November monthly
report, `content/reports/monthly11-check-48h.md`):** reach **538 at +48.2 h = 0.50× the carousel median 1073**, 40 %
of October's lifetime 1341; above ep. 7 at that age (433), below the clubs night carousel (951); likely ends
~580–650. **Day 2 added only +48 reach and 4 likes**: no new comments, sends, saves, follows or profile visits. Likes
63 = 11.7 % (October 11.5 %): same response from whoever saw it, a third of the reach. 3 comments (1 names a
puzzle), 1 send, 0 saves, 1 follow, 5 profile visits. **The monthly Story was never posted** (no Story in any pull
since 2 Dec); post it today only if quick, else drop it. **Pins kept** (538 / 1 follow vs the weakest pin's 2477 /
33). The 3 comment replies are still proposed (in the report). Next monthly (Fri 1 Jan): afternoon, Story the same
day, no other post within hours; add a reason to send or save. No more checks for this post; next data point is
ep. 8 (Mon 7 Dec). **Before that (Fri 4 Dec ~21:05, unattended +48 h check of the Owls Reel,
`content/reports/owls-check-48h.md`):** reach **785 at +48.1 h = 0.98× the 2026 Reel median 798**, 0.38× the October
Reels (~2080), 62 % of the test bar; day 2 +66 (+9 %, the same share as the November Reels); likely ends ~850–950.
**3-Reel test: Reel 1 misses 1260, so Reels 2 and 3 both need it.** Day 2 brought 1 send and 1 save; still 0
comments; watching held (10.4 s of 23 s, skip 45.4 %). Followers 2721, ~3 a day (unchanged; follows per Reel not
returned). **Pins kept** (785 reach vs the weakest pin's 2477). No new comments; the 3 monthly-report replies are
still proposed. 0 live Stories: the monthly Story still looks unposted. No more Owls checks; next `check-monthly11-48`
Sat 5 Dec 01:30. **Before that (Fri 4 Dec ~01:25, unattended +24 h check of the November monthly
report, `content/reports/monthly11-check-24h.md`):** reach **490 at +24.1 h = 0.46× the carousel median 1073**, about
a third of October's lifetime 1341 (October has no +24 h snapshot); above ep. 7 at that age (398), well below the
clubs carousel, also a night post (863). Likes 59 = **12.0 %** (highest carousel rate at this age: reads as shown only
to followers), 3 comments (2 answer the question: a Ravensburger puzzle, a 99-piece; 1 🔥), all unanswered, replies
proposed; 1 send, 0 saves, 1 follow, 5 profile visits. Likely ~530–590 after day 2. **The monthly Story was never
posted** (no Story in any pull since 2 Dec): owner, post it today. Likely causes (hunches): 01:20 slot 4 h after the
Owls Reel, no Story push, recaps lately staying with followers (ep. 7 too). Next monthly: afternoon + Story the same
day. Owner: check the follower/non-follower split in the app. Next: `check-monthly11-48` Sat 5 Dec 01:30 (pin
verdict); `check-owls-48` Fri 4 Dec 21:05. **Before that (Thu 3 Dec ~21:00, unattended +24 h check of the Owls Reel,
`content/reports/owls-check-24h.md`):** reach **719 at +24.0 h = 0.90× the 2026 Reel median 798**, the best November
Reel at that age (Unlucky 13 576, 300M 531) but 0.35× the October Reels (~2080); on the usual day-2 gain it ends
~940–1020, **probably under the 1260 test bar** (Reel 1 of 3; Reels 2 and 3 both need 1260 now). Watching among our
best (10.1 s of 23 s = 44 %, skip 46.0 %), so the opening wasn't the limit. **0 comments** (the hour question, also
on the end card) and **0 sends** (the night-owl buddy is a minority by the Reel's own data), 0 saves, 47 likes
(6.5 %). Follows not returned for Reels; followers 2718. 3 new unanswered comments on the monthly report, replies
proposed. No live Story at 21:00: the monthly Story probably hasn't gone out. Owner: check the Reel's follower /
non-follower split in the app. Next: `check-owls-48` Fri 4 Dec 21:05 (pin verdict). **Before that (Thu 3 Dec ~01:20): the November monthly report PUBLISHED** (https://www.instagram.com/p/Dgd0-YBCFVv/, draft `2026-12-03-monthly`, owner: "you can directly publish when ready"; night slot by that call). Data queried 3 Dec 01:08: **3404 puzzlers took part = the most ever** (Oct 3321, Nov 2025 1917, +78 %), 38 822 puzzles logged (up 129 %; only October's badge-backfill month had more), 39 870 h, 19 997 837 pieces ("2163 short of 20 million"), No. 1 Camp Sight (Ravensburger, 214 puzzlers); spreadsheet imports only 67 results. Builder changes: `monthly-totals`/`monthly-history` now count everyone who took part (teammates included, the 2 Nov rule), a month without a results record headlines a puzzlers record (cover line, chart metric, Story fact), brand photo tags on slides 3–4 + caption @mention. Three-model review (all: publish after small fixes) → cover dek with "Monthly report" (lost with the kicker headers), "No. N" rank badges, equal two-row brand strips, pieces hero, answerable CTA; Opus re-check passed after the slide-4 fixes. **Story ready for the owner's morning post** (`content/drafts/2026-12-03-monthly/stories/story-month.mp4`, 27 s, guide `story-month-sticker-guide.jpg`, link sticker to the post; music BR7 baked in: `story-month-sound.mp4` = B cozy lo-fi s303, the strongest drop on the burst; alt A colour-sort s303; 2 of 4 beds failed QA; 15 min run with Docker up, swap 12 → 48 GB; the month motion now logs key/reveal/outro cues). Checks `check-monthly11-24` Fri 4 Dec 01:25 (also reads the Story), `check-monthly11-48` Sat 5 Dec 01:30 (pin verdict); pins kept (dated recap). **Before that (Wed 2 Dec ~21:00): the Owls Reel "Puzzle o'clock" PUBLISHED** (https://www.instagram.com/reel/DgdXSlEBDaY/, draft `2026-11-25-reel-owls` v2, owner approved in chat). Data re-queried 2 Dec 19:32: 20 052 finished stopwatch sessions of puzzlers on Central European Time, 8 pm = 1924 starts, 12 between 2 and 5 am (the source now says Central European Time: the query covers every CET-zone country). Three-model review (all: publish after small fixes) → bigger dial with 00/06/12/18 labels (8 pm read as 10 o'clock), the hand outside the face, readout on 20:00 at the drop, "Dishes can wait." aside, cover at 4.7 s (question over the lit dial); Opus re-check: ready. Music BR6 (ACE-Step XL, 80 BPM, 4 beds, 28 min with Docker up, swap 15 → 38 GB, peaked ~57 GB): owner picked A night jazz s202 (the only one passing QA). Caption: one hour question + the night-owl send line. First Reel since 18 Nov (3-Reel test bar: 1260 reach). Checks `check-owls-24` Thu 3 Dec 21:00, `check-owls-48` Fri 4 Dec 21:05 (pin verdict); pins kept for now. **Before that (Wed 2 Dec ~17:55, unattended +48 h check of Weekly ep. 7,
`content/reports/weekly7-check-48h.md`):** reach **433 at +48.0 h = 0.40× the carousel median 1073**, half of eps.
5/6 at the same age (840/864); **day 2 added only +35**. 0 sends, 1 save, 0 follows, 9 profile visits, likes 11.3 %
(series high: reads as shown mostly to followers; the split isn't in the API). Eps. 1–6 ended at 794–1284, so ep. 7
is a different level. The records-slide question: 0 answers. The new slides show no sign of helping; n = 1, can't be
separated from the 10-slide length or missing non-follower reach. **Pins kept** (weakest pin 2477 reach / 33 follows;
ep. 7 is a dated recap). No new comments; 3 ep. 7 tag replies + 2 older ones still proposed. Recommendation for ep. 8
(Mon 7 Dec): back to 8 slides, keep the records slide, ~15:00, Story the same evening. Owner: check ep. 7's
follower/non-follower reach in the app. No more checks for ep. 7. **Before that (Wed 2 Dec ~01:20): Android testers Story PUBLISHED through the API**
(https://www.instagram.com/stories/myspeedpuzzling/4042895264234564523, draft `2026-12-02-story-android-testers`, lab
AT1): the first Story the publisher posted itself (Story support added: 9:16 JPEG or MP4 3–60 s with baked-in audio,
no caption or stickers, crash recovery via me/stories; runbook updated). 12 s loop: 14 pieces drop into a phone while
the coral "you" piece hovers over its open slot; "15+ testers needed", "14 days with the app installed", Android 9+,
"Reply to this Story with the e-mail of your Google Play account" or e-mail. Facts from the app session
(speedpuzzling-cz, branch mobile-apps). Three-model review fixed the "already full" misread. Music written for it
(BR5, ACE-Step XL, 4 beds, ~3 min each, ran with Docker up: swap 28 GB after); owner picked B cozy s303. Owner collects
the e-mails by hand for the app team. Check `check-android-story` Wed 2 Dec 23:45. **Before that (Tue 1 Dec ~17:25, unattended +24 h check of Weekly ep. 7,
`content/reports/weekly7-check-24h.md`):** the first 10-slide episode **stalled: reach 398 at +23.5 h = 0.37× the
carousel median 1071**, about half of eps. 5/6 at the same age (763/700) and the lowest +24 h carousel reading we
have; only +55 during Tuesday. **0 sends** (first time), 0 follows, 1 save, 3 tag comments (unanswered, replies
proposed), 0 answers to the question; likes 11.8 % of reach (high: probably shown mostly to followers, not
measurable via the API). No per-slide/swipe data exists in the API. Cause unclear at n = 1 (length, no sends,
account-wide slowdown). **No week-48 Story posted** (none in any pull since Monday; weeks 47–48 without a Story).
Owner: check follower vs non-follower reach in the app. Next: `check-weekly7-48` Wed 2 Dec 17:55 (pin verdict).
**Before that (Tue 1 Dec ~07:40, unattended first monthly review,
`content/reports/monthly-review-2026-12-01.md`, for a sit-down talk on post types):** 17 Oct–30 Nov, lifetime
numbers. Carousels n = 15 median reach **1069**; regular Reels n = 8 split in two: **~2080 (21–27 Oct) vs ~787
(29 Oct–18 Nov)**, none since 18 Nov; **follower growth fell with them** (~13–15 a day late Oct → ~2.4 a day last
week; +282 since 18 Oct; cause not visible in the API). Funny-facts carousels best (median 1374, n = 3, hunch).
Weekly Numbers steady, no fatigue (median 1030, sends 92 % of its first episodes; vs other carousels 0.77×).
No breakout; day/time separates nothing. Proposals: keep Weekly + one funny-facts carousel a week; **3-Reel test in
December** built like the October winners (success = 2 of 3 above 1260); restart Stories; drop Trial Reels as built,
long milestone Reels, general send lines; decide Advent this week; small insights-tool changes (posts table,
follower/non-follower reach, own replies vs puzzler comments). **Before that (Tue 1 Dec ~02:00, unattended +48 h check of the Piece Cruncher clubs
carousel, `content/reports/pieces-check-48h.md`):** reach **951 at +48.2 h = 0.89× the carousel median 1068** (+88
on day 2; Teamwork 1096, pile of shame ~1500 at the same age; still above every Weekly episode). **Question: 9 puzzler
comments (0.95 %), 5 with a piece count; send line: 2 sends (0.21 %), none on day 2.** 68 likes (7.2 %, lowest of the
three funny-facts posts), 4 saves, 2 follows. **Pins kept** (weakest pin 2474 reach / 33 follows). No new clubs
comments; import comment still unanswered; 3 new tag comments on ep. 7, replies proposed. 0 live Stories seen (the
week-48 Story wasn't in the pull). No more checks for this post. **Before that (Mon 30 Nov ~17:52): Weekly Numbers ep. 7 (week 48) PUBLISHED** (https://www.instagram.com/p/DgX4KtBDjq-/,
`2026-11-30-weekly-rc1`, owner approved in chat). First 10-slide episode: new slides **last week's events**, **new in
the app** (own slide + GitHub line; features from the new `app-news` agent reading main commits) and **new on MSP**
(34 solo records on puzzles with 20+ solvers, PBs, first solves, the question; replaces the old PB slide). 1 photo tag
refused (@meltownsend_, invalid user id). Checks `check-weekly7-24` Tue 1 Dec 17:25 (also the Story) and
`check-weekly7-48` Wed 2 Dec 17:55 (pin verdict). Story to be posted by hand tonight. Token refreshed (valid to 29 Jan). The biggest-puzzle pick now uses approved puzzles only (a pending kids' puzzle had
its product number 19682 as the piece count). **Before that (Mon 30 Nov ~07:20, unattended weekly review,
`content/reports/weekly-review-2026-11-30.md`):** 3 carousels, no Reels, no Stories (none since 16 Nov). **Teamwork
1297 reach = 1.18× the carousel median 1102 at +5.4 d** (15 sends, 6 saves, 4 follows; +201 reach and +4 sends after
day 2). Weekly ep. 6 934 (0.85×; **6 of 6 episodes below the median**). Clubs 879 at +28 h (0.80×). Followers
**2694 → 2711 (+17, the slowest week)**. Suggestions: ep. 7 at ~15:00 + its Story in the evening; one funny-facts
carousel Wed/Thu ~19:00 (or the Advent announcement; door 1 was planned for today, decisions still open); share every
feed post to a Story. Token expires 12 Dec: refresh due. 6 comments unanswered (+1 optional), replies proposed.
**Before that (Mon 30 Nov ~02:00, unattended +24 h check of the Piece Cruncher clubs
carousel, `content/reports/pieces-check-24h.md`):** reach **863 at +24.2 h = 0.78× the carousel median 1102**
(Teamwork 1001, pile of shame ~1160 at the same age; night slot: 357 at +6 h). **The single number question worked:
9 puzzler comments = 1.04 % of reach (Teamwork 0.20 %), 5 with a piece count.** **The send line flopped: 2 sends
(0.23 %)**: it names a trait of the reader, not someone else. 61 likes (7.1 %), 3 saves, 0 follows. 1 new comment
unanswered (import praise, reply proposed). Check 2 `check-pieces-48` Tue 1 Dec 02:00 (pin verdict).
**Before that (Sun 29 Nov ~01:52): Piece Cruncher clubs carousel PUBLISHED** (https://www.instagram.com/p/DgTlVlvjFYT/,
draft `2026-11-29-piece-clubs`, 6 slides, funny facts; owner said "publish now" at night, so the slot is ~01:52, not the
15:00 proposed). New: paper-cut summit cover and base camp (lab PC1, Z-Image Turbo; owner picked H6 and marker wording
L5 "2M+ · 1 puzzler") and the **first three-model visual review** (Haiku, Sonnet, Opus rated every slide; fixes
applied; now a standing rule). Checks: `check-pieces-24` Mon 30 Nov 02:00, `check-pieces-48` Tue 1 Dec 02:00 (pin
verdict) → `content/reports/pieces-check-*.md`. Test: one question everyone has a number for. Pins kept. Open:
slashed zeros flagged by all three reviewers (house font, owner to decide). Cats vs dogs still on hold; the Owls Reel
waits for music.
**Before that (Thu 26 Nov ~20:45, unattended +48 h check of the Teamwork carousel,
`content/reports/teamwork-check-48h.md`):** reach **1096 at +47.9 h = 1.00× the carousel median (1096)**, +95 on
day 2; pile of shame had ~1500 at the same age, every other pipeline carousel 756–864. **11 sends = 1.00 % of reach
(median 0.64 %), all on day 1.** 3 comments (the question didn't land), 97 likes (8.9 %), 3 saves, 2 follows.
First AI paper-cut carousel cover: **neutral** as far as n = 1 shows. **Pins kept** (2 follows vs ~32 on the
weakest pin). The "slower in pair" comment is still unanswered (reply proposed). No more checks for this post.
**Before that (Wed 25 Nov ~20:20, unattended +24 h check of the Teamwork carousel,
`content/reports/teamwork-check-24h.md`):** reach **1001 at +23.3 h (0.94× the carousel median 1066)**, second only
to the pile of shame at the same age (~1160); **11 sends = 1.10 % of reach (median 0.66 %): the send-a-friend line
worked**; the question didn't (3 comments, 2 from puzzlers). 89 likes (8.9 %), 2 saves, 1 follow. Non-follower share
not returned; no overnight snapshot (the 08:10 pull failed on a network error after wake). 1 comment unanswered
("slower in pair…"), reply proposed. Pin verdict at the +48 h check, Thu 26 Nov 20:45; it's a real candidate.
**Before that (Wed 25 Nov ~19:45, unattended +48 h check of Weekly ep. 6,
`content/reports/weekly6-check-48h.md`):** reach **864 at +48.0 h (0.81× the carousel median 1066)**, so **6 of 6
episodes are below it**. It overtook ep. 5 at the same age (840; +164 on day 2), but got half its sends: **5 (0.58 %)
vs 10 (1.19 %)**, with 0 comments and 2 follows. Hunch (n = 1): the evening slot catches up on reach, not on sends.
**Pins kept** (dated recap, below the median). Still no week-47 Story, so the own-music test moves to week 48.
1 new Teamwork comment is unanswered (reply proposed). Followers 2701. No more checks for ep. 6.
**Before that (Tue 24 Nov ~18:45, unattended +24 h check of Weekly ep. 6,
`content/reports/weekly6-check-24h.md`):** reach **700 at +23.0 h (0.64× the carousel median 1096)**, against 763 for
ep. 5 at the same age; **4 sends** (0.57 %, all overnight; ep. 5 had 9), 0 comments, 2 follows, 47 likes (6.7 %).
This is the first same-age comparison. Posting at 19:42 instead of 15:11 looks a bit worse on early sends and
comments (n = 1 each, a hunch). **No week-47 Story was posted** (0 live Stories since publishing). No new comments;
4 older ones are still unanswered. The +48 h check with the pin verdict runs Wed 25 Nov 19:45.
**Before that (Mon 23 Nov ~07:20, unattended weekly review,
`content/reports/weekly-review-2026-11-23.md`):** a quiet week (Weekly ep. 5, its Story, the 300M Reel; nothing posted
Thu 19 to Sun 22 Nov). Nothing beat its median: ep. 5 **942 (0.86×)** with the series' best sends (10, 1.06 %); 300M
Reel **617 (0.79×)**, 13.5 % likes, 0 sends; week-46 Story 371. Follower Reels are 4 of 4 below the Reel median since
29 Oct. Followers **2672 → 2694 (+22, ~3 a day, slowest yet)**. Suggestions: ep. 6 at ~15:00 and its Story in the
evening; no Reels over ~30 s and no general send lines; one pile-of-shame-style "everyone can answer" carousel midweek
before Advent. 4 comments unanswered (300M Reel, ep. 5 ×2, import), plus older optional ones; replies proposed.
**Before that (20 Nov ~18:50, unattended +48 h check of the 300M Reel,
`content/reports/reel300m-check-48h.md`):** reach **577 at +48.1 h (0.75× the Reel median 773**; +46 on day 2;
Unlucky 13 had 631), 885 views, **77 likes = 13.3 %** (best 2026 Reel), 2 saves, 1 comment (still unanswered, reply
proposed), **0 sends**. Avg watch **13.3 s = 23 % of 57 s** (seconds held, share is the lowest of any Reel), skip
56 %. **Pins kept** (below-median reach, dated number). Story still not seen live. Followers 2688. No more checks.
**Before that (19 Nov ~18:50, unattended +24 h check of the 300M Reel,
`content/reports/reel300m-check-24h.md`):** reach **531 at +24.1 h (0.69× the Reel median 773**, Unlucky 13 had 576),
811 views, **69 likes = 13.0 % of reach (best 2026 Reel)**, 1 save, 1 comment (unanswered, reply proposed), **0 sends**
despite "send this to a puzzler you love". **Avg watch 12.4 s = 22 % of 57 s** (seconds held, share didn't; skip rate
57.9 %, 2nd-worst). Non-follower share, follows and retention not returned. **The 300M Story was not seen live in
any pull**: apparently not posted. Followers 2686. Check 2 `check-reel300m-48` Fri 20 Nov 18:50 (pin verdict).
**Before that (18 Nov ~01:00, unattended sound lab night):** the sound pipeline is
built (plan `docs/ideas/sound-pipeline.md`): the motion kit logs **sound cues** (`<video>.cues.json`), `lab/sfx/plan.py`
turns them into reactive sound effects (recap/comic; code-made kit incl. comic sounds), `lab/music/fit.py` fits a bed
(strong drop on the key cue + own outro / natural ending on the last frame / fade), adds the **signature in the bed's
key**, masters and runs a **QA gate**; `lab/music/vocal_check.py` flags sung tag text (Demucs); **`tools/sound.ts`**
finishes a rendered video in one step and tags the draft (`audio`, `sfx_style`; Insights groups "By sound" after a
review-server restart). Labs to rate: **MU2** (house sound: 3 directions × 2 endings × 2 seeds, fitted to the week-46
Story), **FX1** (SFX on the Story, 5 signature candidates, comic SFX on the pile-of-shame and Unlucky 13 Reels),
**MU3** (trend recipes: only 2 of 13 beds made). The GPU queue (rest of MU3 + the MOSS puzzle-foley test) was
**stopped by Claude Code for low memory** at ~00:55 (swap 19.6 GB) and not restarted: needs the owner's go.
**Also newest (18 Nov ~15:20, unattended +48 h check of Weekly Numbers ep. 5, `content/reports/weekly5-check-48h.md`):**
reach **840 at +48.1 h (0.77× the carousel median 1085)**: the fifth of five episodes below the median; likely ends
~900–950. **10 sends = 1.19 % of reach, over twice eps. 3–4 (~0.50 %)**, yet no extra reach. 2 follows, 0 saves,
69 likes. **Pins kept** (fails on reach, dated recap). The 2 ep. 5 comments are still unanswered (replies proposed).
Check 1 misread ep. 2 (store: 1053 reach / 7 sends / 6 follows lifetime). Followers 2683. No more checks for ep. 5.
**Before that (17 Nov 21:30, unattended final check of the week-46 Story, the first
with our own music, `content/reports/story46-check.md`):** at +22.5 h reach **371** (~14 % of followers; teaser 401,
spreadsheets Story 489), views 476, 0 replies, 0 shares; **exits 21.6 % and taps forward 55 % of views, between the two
app-music Stories (25.5 %/56 % and 16.9 %/48 %): no warning sign for the music.** Lower reach most likely from the
22:59 posting time (215 at +9 h). n = 1: a hunch. No same-age weekly Story with app music exists (wks 42–45 expired
before snapshots). Served-quality re-download not done (unattended run can't call the API; `media_url` isn't stored).
Link taps only in the app archive (owner). **Earlier (17 Nov ~20:05, unattended +48 h import launch check,
`content/reports/import-launch-check-48h.md`):** carousel at +48.2 h reach **756** (0.70× the carousel median 1074,
~half the pile of shame at the same age), views 2128, 67 likes, 5 comments, **47 sends unchanged since +11.5 h**,
2 saves, 1 follow; no new comments, no new sandbox requests (still 2, both answered); "🙌😍" still unanswered (reply
proposed); **pins kept** (fails on reach, not evergreen). Followers 2680. No more checks for this post; imports on MSP
still to count in a live session. **Earlier (17 Nov ~14:30, unattended +24 h check of Weekly Numbers ep. 5,
`content/reports/weekly5-check-24h.md`):** reach 763 at +23 h (0.71× the carousel median 1073, usual series level),
**9 sends (1.2 %, a series record; eps. 2–4 ended with 4–5)**, 2 follows, 0 saves; posted 15:11 instead of ~20:00:
no visible harm, n = 1. Week-46 Story at +15.5 h: reach 305, 0 replies, exits 23 % (same as the teaser). 2 new
comments unanswered (replies proposed). Next: `check-story46` tonight 21:30, `check-weekly5-48` Wed 15:15.
**Earlier (16 Nov ~23:05): audio for automated Reels/Stories researched**
(`reports/Automated Reels and Stories audio.md`, `reports/Local audio models and practice.md`); owner decisions:
baked-in audio by default, no credit anywhere (Stable Audio out), ACE-Step 1.5 XL as the generator (Magenta RT 2
acceptable), free library first. Lab **MU1** (34 beds, owner ratings; `lab/music/`). **Week-46 Story posted by hand
22:59 with our own music** (`MU1-data-xl-turbo-s202-fit2`, drop fitted to the video by hand), check `check-story46`
Tue 17 Nov 21:30. Instagram serves Stories at 720p / 0.37 Mbit/s. Next: automate the bed fit (backlog). Earlier: Updated 2026-11-16 ~20:05 by the unattended **+24 h import launch check**
(report `content/reports/import-launch-check-24h.md`): carousel at +24.2 h reach **667** (0.63× the 2026 carousel
median 1051, ~0.57× the pile of shame at the same age), views 1867, 60 likes, 5 comments (3 puzzlers), **47 sends
(7.0 % of reach), all in the first 11.5 h and none since**, 2 saves, 0 follows, 5 profile visits; the sends didn't
turn into reach (+124 in the last 12 h); **2 sandbox/testing requests, both already answered by the owner** (no new
ones; one has no MSP account yet); 1 comment unanswered; no live Story in the API (share to Story not seen); import
counts on MSP itself not checked (live session). Before that ~15:05: **Weekly Numbers ep. 5 PUBLISHED 15:11 Prague** (https://www.instagram.com/p/Dfzio69jjl8/, `2026-11-16-weekly-rc1`, week 46, 8 slides, approved by the owner in chat; checks `check-weekly5-24` Tue 17 Nov 14:30 and `check-weekly5-48` Wed 18 Nov 15:15; Story to be posted by hand; layout fix in `src/posts/weekly.ts`: full brand under the cover boxes, shoutout solve count only when it fits). Before that 2026-11-16 07:20 by the unattended **weekly review** (week 9–15 Nov,
report `content/reports/weekly-review-2026-11-16.md`): pile-of-shame carousel best of the week (1941 reach = 1.52×
median, 60 comments, 18 sends); **import launch 47 sends at +11.5 h** (9 % of reach 525, a record; the specific "send
them this" line); Unlucky 13 Reel 0.84×, Trial Reel 89; Weekly Numbers below the carousel median 4 of 4; followers
2639 (12 Nov) → 2672, ~9/day; suggestions: a specific send line in every non-weekly post, no Trial Reels or Reel
comment questions for now, answer import comments in one batch tonight and compare Tuesday's pull; 8 replies
proposed. Before that 2026-11-15 ~19:55: **import launch carousel PUBLISHED 19:50 Prague** (https://www.instagram.com/p/DfxduLajYkP/, `2026-11-15-import-launch`, 7 slides, cover "Import? Break it. (Gently.)", builder `src/posts/import-launch.ts`; checks `check-import24` Mon 16 Nov 20:00 and `check-import48` Tue 17 Nov 20:00; owner DMs sandbox testers who comment "sandbox"; decisions 2026-11-15). Before that 2026-11-15 17:45 by the unattended +48 h Unlucky 13 check (Reel at +48.2 h: reach 631 = 0.82× the Reel median, 1 comment, 2 sends, skip 47.9 %; comment question didn't work; **pins kept**; the 300M poll Story was never posted, recommendation: drop the poll, do only the milestone post; report `content/reports/unlucky13-check-48h.md`); before that 2026-11-14 18:20 by the unattended spreadsheets Story check (final API read at +22.6 h: reach 489, views 694, 1 reply, 4 shares, 5 profile visits, 0 follows; samples must be counted by hand in DMs and e-mail; report `content/reports/spreadsheets-story-check-24h.md`); before that 2026-11-14 18:00 by the unattended +24 h Unlucky 13 check (Reel reach 576 / 1 comment / 2 sends at +24.5 h, skip 48.6 %; caption-poll votes not in the API; 300M Story not found in the API; report `content/reports/unlucky13-check-24h.md`); before that 2026-11-14 12:33 by the unattended +48 h pile-of-shame check (carousel 1725 reach / 18 sends / 60 comments at +58 h, Trial Reel finished at 89 reach, pins kept; report `content/reports/pile-of-shame-check-48h.md`); before that 2026-11-13 evening (Story "We want your spreadsheets" approved as draft `2026-11-13-story-spreadsheets`, lab SW1; kicker headers removed from every post, Story and Reel; earlier: Unlucky 13 Reel published 17:31 Prague with a caption poll, checks scheduled; earlier: Friday-the-13th Reel drafted + 300M Story; countdown-teaser exception to the Stories rule); earlier 2026-11-13 by the unattended +24 h check (pile-of-shame numbers in its rows); earlier 2026-11-12 (pile-of-shame funny fact published ~02:20 Prague, lab SH1 A; new rules: private collections OK in anonymous aggregates, funny tone throughout funny facts, no AI model credits on slides; earlier 2026-11-09: Weekly Numbers ep. 4 published with the most-solved-boxes cover (owner's pick) + animated Story; the weekly median now follows MSP's per-puzzler-best rule and is labelled "median"; earlier 2026-11-07: tier list + HELL tier published; medians now follow MSP's per-puzzler-best rule, audit of older queries in the backlog; earlier 2026-11-05: missing-piece Reel published: AI paper-cut plates from lab MP1, local WAN video tested and parked as too slow; review app plays MP4s; slower-Reels pace rule; earlier 2 Nov: Weekly Numbers ep. 3 published + Story; puzzlers now count registered teammates; tag pre-check `tools/check-tags.ts`; earlier 1 Nov: first monthly report drafted: `node tools/draft.ts monthly`, colour mosaic from DL4 H4-26/27/28 in `src/posts/mosaic.ts`; new rules: Stories only point to posts, Reels lighter on text; earlier 29 Oct: achievements launch Reel + holder Story published: lab AC1, look L4, builder `src/motion/reel-achievements.ts`; earlier 27 Oct: grind Reel: lab GR1, L1 builder, draft; Weekly Numbers ep. 2 drafted, week-on-week fixed; earlier: partner finder launch Reel drafted: src/motion/reel-partners.ts; standing rules: event-neutral feature promos, no white piece, hooks never narrow the feature).

## Where we are

**24 Nov 2026:** the teamwork carousel ("2 puzzlers. Not 2× faster.", 9 slides: pairs and teams vs solo medians, the same-puzzler check, records vs medians; Fable as advisor; first AI paper-cut stills on a carousel, Z-Image Turbo lab TW1) went out at ~20:52 Prague: https://www.instagram.com/p/DgIwDakjYa-/. Checks at +24 h (25 Nov 20:20) and +48 h (26 Nov 20:45) are scheduled.

**18 Nov 2026:** the 300M Reel ("origin story", 57 s, music BR3 with the new fit mode "rewind") went out at ~18:45
Prague, **the first Reel published through the API** (`publish.ts` now handles Reels: MP4 via R2, ffprobe preflight,
cover by `thumb_offset`). Checks at +24 h / +48 h are scheduled. The matching Story `2026-11-18-story-300m` is ready
for the owner to post by hand with a sticker to the Reel.

Phase: **live.** The first pipeline post went out on **Sat 17 Oct 2026**: "Which is faster? The postcard trio"
(https://www.instagram.com/p/Del3tI6jfM0/), a 4-slide carousel in the house style with fresh data, a Ravensburger photo
tag and a poll Story follow-up. House style **H4** is decided (`HOUSE` in `src/design/house.ts`). Labs DL1–DL4, LM1
(logo motion), IL1 (illustrations) stay local as reference. Growth strategy researched, rhythm to be confirmed.
**Advent of Puzzle** (December campaign) researched, designed and prototyped overnight 17 Oct: decisions waiting in
`docs/advent-morning.md`.

| Area | State |
|---|---|
| Research | Two reports in `reports/`, 16 research notes in `research_notes/`, idea bank `docs/ideas/brainstorm-2026-10.md` (48 ideas; owner approved atlas, cats vs dogs, tier list, museum, timely stories as ideas) |
| Data | Read-only production queries in `queries/*.sql` (54), cached in `content/cache/`; every query excludes private profiles |
| Rendering | HTML/CSS/SVG → Playwright → 1440×1800 JPEG (q93 4:4:4 sRGB) + Instagram-simulated preview; in-page QA lint |
| Puzzle pieces | `src/pieces/jigsaw.ts` generator (interlocking by construction, tested) — the only allowed source of pieces |
| House system | `src/design/house.ts`: 7 contrast-checked grounds (navy, deep navy, coral, indigo, sky, ocean, white-with-depth), type scale, quiet header with one device, outlined logo (`assets/brand/speedpuzzling-logo-outline.svg`, built by `src/design/build-logo.ts`), chart tokens, hero numbers, `frame()`/`slide()`/`cover()`, variants H1–H3 |
| Labs (local galleries) | DL1 styles (9 looks × 9 post types, 184 slides), DL2 creative formats, DL3 idea prototypes, AI1 overnight images (94), **DL4 house system**: 36 posts × 3 variants (87 stills + 4 Reels each) + J1 funny-fact drawing approaches (12), all 0 QA errors (`lab/dl4/README.md`) |
| Review app | `node tools/review.ts` → http://127.0.0.1:4173/review — drafts with feed/grid mock, caption lint, data freshness, approve/schedule/request changes/reject; lab galleries with Works/Unsure/No-go per slide |
| Drafting | `node tools/draft.ts <builder>`: fresh queries → `facts.json` → slides in HOUSE (QA gate) → caption + alt text → draft `in_review`; Story follow-up frames in `stories/`. Builders in `src/posts/` (first: `faster.ts`, "Which is faster?"); builders: `faster-postcards`, `about` (each declares `searchPhrases`) |
| Caption voice (1 Dec) | `msp-captions` skill → pass with the global `humanizer` skill (`~/.claude/skills/humanizer`, v4.0.0; MSP overrides in the skill) → `src/captions/lint.ts`, which now also warns on humanizer tells (staged openers, deep sayings, closers, serves as, chatbot residue) |
| Insights (automatic since 12 Nov) | Background jobs (macOS launchd, see CLAUDE.md "Background jobs", `tools/scheduled/`): insights pull at 08:10 and 20:10 into `content/state.sqlite`; unattended Claude checks after every post (+24 h, +48 h with pin verdict), weekly review Mon 07:20, monthly review on the 1st; reports in `content/reports/`. Review app page **/review/insights** (`src/review/insights.ts`): every post vs its format's median, medians by format / series / mechanic with post counts, reports; published drafts show their own snapshots. `tools/comments.ts` lists comments read-only |
| Publishing | `src/publish/publish.ts`: single images and carousels via Instagram Login API + Cloudflare R2, photo tags (`user_tags`), retry on Instagram's transient "Media ID is not available"; **first real post 2026-10-17**. Stories are posted by hand (stickers); Reels publishing not implemented; posts published by hand are linked with `node tools/link-post.ts <draft-id>` |
| Insights | `node tools/insights.ts` → `content/state.sqlite` (71 historical posts backfilled) |
| Motion | HyperFrames 0.8.152 (pinned devDependency): Reels in the house style (`lab/dl4/reels/`), logo motion modules and chains (`lab/logo/`, LM1) |
| AI images | Overnight runner `tools/ai-batch.ts --batch <file>` (calm-gated, watchdog, resource log; shared core `lab/ai/core.ts`); AI1 done 2026-10-14 (94 images); **IL1** (`lab/ai2/`, 6 illustration directions × 7 subjects) ran 2026-10-16 10:58–15:05: 199/199 images, 0 failures, all auto-checks pass, peak 20 GB (klein 9B) |
| Token | Instagram token valid until **2027-01-29** (refreshed 30 Nov) (`node tools/ig-token.ts status`; refresh with `refresh`) |
| Campaigns | Advent of Puzzle: design `docs/ideas/advent-of-puzzle.md` (calendar, 24 doors, matching, seeded draw, rules draft, GDPR), evidence `research_notes/…/giveaways_and_advent_2026.md`, ideas `docs/ideas/giveaways-2026.md`; lab **AD1** (`lab/advent/`, 62 slides, 5 door variants incl. V5 festive); read-only automation `src/campaign/` + `tools/campaign.ts` (collect Story replies by DM, tolerant matching, commit–reveal draw, launchd job written but not installed) |
| Repo | Public: https://github.com/MySpeedPuzzling/instagram-studio (MIT; logos and font excepted), pushed 2026-10-17 |
| Profile (18 Oct) | Profile check 47/100 → fixed: bio B1 (community tone, 11,000+ puzzlers, 86 countries), category community + contact e-mail, "Quizzes" highlight with a house-style cover (`tools/highlight-covers.ts`), quiz comments answered (data checked against the site). Name stays MySpeedPuzzling; UTM bio link reverted (it showed). Notes: `research_notes/…/profile_audit_2026-10-18.md` |
| Start here (18 Oct) | Pinned evergreen explainer `node tools/draft.ts about` (draft 2026-10-18-about, C1 "missing piece" cover from lab **AB1**, coral intro poster): published by hand 18 Oct 17:29 (https://www.instagram.com/p/DepAfaWDaud/), pinned with the WJPC post and the quiz; insights at +48 h (Tue 20 Oct ~17:30). Refresh ~yearly. Audience notes in `editorial/audience.md` (read before every post) |
| Weekly Numbers (18 Oct) | Builder from the owner's list: cover, most-solved (boxes), fastest solo/pairs/teams 500 & 1000 with the typical time, most solves, seeded shoutout draw (3 of everyone who solved; not already named), the week in hours (day chart), personal bests. Counts solves **finished** in the week: ~1 in 6 logged results are older solves typed in later (they topped "most active" with 189). Pairs/teams named only when every member is a featurable registered player. Lint skips declared proper nouns (`proper_nouns`, e.g. "Vibrant Vases") |
| First Reel (21 Oct) | "Twice the pieces, so twice the time?" (1000 vs 500 solo: 3×), 30.4 s, published by hand 15:55 (https://www.instagram.com/reel/DewjphkIOPy/, draft `2026-10-21-reel-1000`, music added in the app, @ravensburgerglobal tagged). Builder `src/motion/reel-1000-v2.ts` (`node tools/motion.ts reel1000 <id> --look v2`; v1 looks A/B/C kept), data `queries/reel-1000-vs-500.sql`, new `logoExit()` in `src/motion/logo.ts`. Shared to Story as is (22:30, no sticker: a full-screen Reel share leaves no sticker room). Served copy only 720×1280 / 0.6 Mbit/s (blur); owner turned on "Upload at highest quality". Highlight "Did you know" cover in `content/highlights/` |
| Grind Reel (27 Oct) | "Same puzzle. 211 times.": the most-repeated puzzle (211 solo solves of one 500) as a learning curve + the community curve by try and size. Lab **GR1** (3 looks × 6 key frames) → owner picked L1 Staircase; builder `src/motion/reel-grind.ts`, `node tools/motion.ts grind <id> [--fresh]`, **published by hand 27 Oct 21:22** (https://www.instagram.com/reel/DfAs85vN3QT/, draft `2026-10-27-reel-grind`, @cobblehillpuzzles tagged); insights at +24/+48 h; not pinned. Unboxed solves excluded; unboxed repeat saved for December |
| Achievements Reel (29 Oct) | "5 new achievements" **published by hand 29 Oct 16:03 Prague** (https://www.instagram.com/reel/DfFSLQLNCQK/, draft `2026-10-29-reel-achievements`, linked; caption as drafted, only iOS turned ' into ’). Look L4 from lab **AC1** (the app's own last-piece reveal, cut A, then the shelf), builder `src/motion/reel-achievements.ts`; follow-up sticker Story with holder numbers (`--story`, query `achievements-new-holders`) + link sticker to /en/achievements posted by the owner ~16:10 (Story insights before it expires, Fri ~16:00). Insights at +24/+48 h; pin candidate (evergreen) if it beats the grind and partner Reels |
| Piece quiz (31 Oct) | "1 piece, 3 hints: which Halloween puzzle is it from?" (Fantasy Mystic Witch, Ravensburger 500), 7-slide zoom-out carousel A from lab **PQ1**, shared module `src/posts/piece-quiz.ts`, builder `node tools/draft.ts piece-quiz-halloween`, **published 31 Oct ~11:20 Prague** (https://www.instagram.com/p/DfJ7Cx6CPBJ/, draft `2026-10-31-piece-quiz-halloween`, @ravensburgerglobal tagged on the answer slide). Animated teaser Story (bats, piece flip, `src/motion/story-piece-quiz.ts`) + countdown posted Fri 30 Oct evening. Insights at +48 h decide the weekend rotation |
| Monthly report (1 Nov) | First monthly recap, October 2026: **published Sun 1 Nov ~13:30 Prague** (https://www.instagram.com/p/DfMuk0dCNqu/, draft `2026-11-01-monthly`, 5 slides, mosaic cover). Builder `src/posts/monthly.ts` + `monthly-data.ts`, queries `monthly-totals`, `monthly-history`, `monthly-boxes` (results logged in the month, like the website's statistics page), mosaic module `src/posts/mosaic.ts` (ported from the DL4 lab). October = biggest month ever (43 748 results logged vs September's 33 024). Weekly Numbers moves to Mon 19:00; the Reel went out the same evening as a Trial |
| October Reel (1 Nov) | "October in 1000 puzzles" **published by hand as a Trial Reel 1 Nov 23:05 Prague** (https://www.instagram.com/reel/DfNwtXvN6fv/, draft `2026-11-04-reel-october`, linked; caption as drafted, only iOS ’; auto-share to followers on). Builder `src/motion/reel-month.ts`, `node tools/motion.ts month <id> [--story]`, lab MR1. Story version (same animation + link sticker to the report) posted to everyone the same evening, in the Recaps highlight. Insights: Story link taps before Mon ~23:00, Reel at +24/+48 h (check the API returns Trial stats) |
| Weekly Numbers ep. 3 (2 Nov) | Week 44 (26 Oct to 1 Nov) **published Mon 2 Nov 19:59 Prague** (https://www.instagram.com/p/DfQAZ3yCMhw/, draft `2026-11-02-weekly-rc1`, 8 slides, 13 photo tags incl. brands, all pre-checked with the new `tools/check-tags.ts`: first weekly published on the first attempt). 7846 solves (+0.5 % like for like), 1798 puzzlers, 54 countries, 652 PBs. Fixes: long team detail lines, blank names skipped in the draw, one tag per account per slide, brand tags + caption @mention, `weekly-totals` embargo filter. Animated Story with the "Full report" link sticker **posted by the owner 2 Nov evening** (Recaps highlight: weeks 42–44 + October). Read Story insights before it expires (Tue 3 Nov evening); post insights at +48 h (Wed 4 Nov ~20:00). Open: weekly cover to lead with a visual (1 Nov rule)? |
| Missing-piece Reel (5 Nov) | "WHERE IS IT?" humour Reel **published by hand 5 Nov 00:24 Prague** (https://www.instagram.com/reel/DfVoS2LtIix/, draft `2026-11-05-reel-missing` v4, linked; caption as drafted, only iOS ’). 37 s: splash "Based on 646 true stories" over Cats on the Shelf (Ravensburger) with one empty slot → AI **paper-cut** search beats (sofa, box, dog, cat; lab MP1, IL1 I2 recipe) → suspects (notes mention cats 41×, dogs 11×) → coral 646 → "15 found it later", the piece was under the puzzle → send. Builder `src/motion/reel-missing.ts` + `src/posts/reel-missing.ts`, `node tools/motion.ts missing <id>`, plates in the draft's `plates/`. Not pinned (exact numbers). Insights at +24/+48 h (Fri/Sat ~00:30) vs the other Reels: sends, retention, skip rate |
| Weekly Numbers ep. 4 (9 Nov) | Week 45 (2–8 Nov) **published via API Mon 9 Nov ~20:25 Prague** (https://www.instagram.com/p/DfiE1_1ERhA/, draft `2026-11-09-weekly-rc1b`, 8 slides). Owner picked cover **B: the three most-solved boxes** over the stat strip (rc1 rejected). Median solo 500 now by the per-puzzler-best rule (1:05:37), labelled "median". 8001 solves (+2.0 %), 2000 puzzlers, 56 countries, 609 PBs. 12 photo tags ok, 1 refused (invalid user) and dropped. Animated Story rendered (`stories/story-1-video.mp4`) for the owner to post with the "Full report" link sticker. Insights at +48 h (Wed 11 Nov ~20:30) |
| Tier list (7 Nov) | "From 40 to 100 minutes" subject tier list + HELL tier **published via API Sat 7 Nov 10:38 Prague** (https://www.instagram.com/p/Dfb4M90DAMO/, draft `2026-11-07-tier-list` v17, 6 slides, @ravensburgerglobal tagged on the HELL slide). One puzzle per subject (most puzzlers), medians by MSP's own rule (each puzzler's best counts once; rounded once from seconds; all 23 match the puzzle pages). Builder `src/posts/tier-list.ts` (`node tools/draft.ts tier-list`), queries `tier-subjects`, `tier-hell`. Owner review: median labels everywhere, the all-solves median and a subject number next to one box were misleading (new standing rule), museum/shelf AI slides tried and dropped as duplicates. Insights at +48 h (Mon ~10:40): comments (HELL nominations), saves, shares |
| Pile of shame (12 Nov) | Funny fact "The pile of shame is real": **published via API Thu 12 Nov ~02:20 Prague** on the owner's "publish" (https://www.instagram.com/p/Dfn2uDhCG9G/, draft `2026-11-12-pile-of-shame`, 8 slides, lab **SH1** direction A); facts queried 01:13 UTC. Insights at +24/+48 h; pin verdict at +48 h. 36% of collected puzzles never solved (private collections counted in anonymous aggregates, owner rule), pile ladder in median hours (untimed puzzles get their piece count's typical time), biggest pile 929 puzzles / 1907 h, bigger box → braver puzzler (27% → 69%), two old-museum exhibits (Most Everyone is Mad 82%, Speed Puzzling 86 of 132). Builder `src/posts/pile-of-shame.ts` (`node tools/draft.ts pile-of-shame`), queries `shelf-shame-*`; AI plates (Z-Image Turbo, local) in `content/labs/SH1/stills` (cover s4-natural-221, museum m1-museum-212), runner `content/labs/SH1/ai.ts`; @ravensburgerglobal tagged on slide 7. **+33 h (13 Nov check):** reach 1282 (= the 2026 carousel median 1280), 44 comments (the most of any pipeline post; ~30 from puzzlers), 11 sends (0.86 % of reach), 3 saves, 3 follows: a comment/send post, not a follower magnet. Report `content/reports/pile-of-shame-check-24h.md`. **+58 h (14 Nov check):** reach 1725 (1.35× median; +35 % on day 3 after the owner's batch of replies), 60 comments (~35 from puzzlers), 18 sends (1.04 % of reach, best pipeline share rate), 4 saves, 4 follows. **Pin verdict: keep all three pins** (exact, drifting numbers fail the evergreen rule; 4 follows vs 32–69 on the pins). 4 newer comments with proposed replies in `content/reports/pile-of-shame-check-48h.md` |
| Pile-of-shame Reel (12 Nov) | **Published by hand as a Trial Reel 12 Nov 12:22 Prague** (https://www.instagram.com/reel/Dfo77FvN163/, linked; insights at +24/+48 h).  "I will solve it this weekend": the carousel's topic as a **Trial Reel for non-followers**, built overnight on the owner's brief (autonomous run). 42.7 s loop: splash → time-lapse of one shelf (DAY 1 → 8 → 60 → 365 → 1460, one excuse per stop; dust, the NEW sticker falls, cobwebs, a spider) → coral 36% → the biggest pile as a wall of shelves, one box per unsolved puzzle, counter to 929, "79 days of puzzling. Non-stop. Snacks not included." → old museum, the picture light flickers on: Speed Puzzling, 86 of 132 owners → send. Draft `2026-11-12-reel-shelf` (**in_review**, QA 0 errors, data 12 Nov 02:10Z; re-render with `--fresh` if posted after 13 Nov 03:00 Prague). Builder `src/motion/reel-shelf.ts` + `src/posts/reel-shelf.ts`, `node tools/motion.ts shelf <id> [--fresh]`, idea `docs/ideas/reel-pile-of-shame.md`. Art from lab **SH2** (local): the approved dusty shelf made brand new and older by image edit, and a generated first/last-frame time-lapse (576×720, 49 frames, 23 min) used as an image sequence under crisp code boxes. Owner review 12 Nov (v2–v3): seams clear of the text, cross-fade under the poster, "I will", 929 different boxes on the wall (query `shelf-shame-wall`), no masthead site line, pictures keep their colour; owner: "perfect". Posting is by hand (Reels publishing not implemented): Trial Reel, music added in the app, @ravensburgerglobal tagged. **Teaser Story for followers posted 12 Nov ~12:34 Prague** (`--story`, 19.8 s, Link sticker to the carousel, the Reel's music; Story insights before Fri ~12:34; owner decision: Trial Reel for non-followers + Story for followers). **+24 h (13 Nov check):** Trial Reel reach 84, views 87, avg watch 3.1 s of 42.7 s, skip rate 78 %, 0 likes/comments/sends/saves (the API does return Trial stats; the October Trial: 167 reach, 81.5 % skip): strangers leave in the first 3 s, fix the opening before the next Trial. Teaser Story at +23 h: reach 401, views 506, 2 replies, 284 taps forward, 129 exits, 11 back; link taps are not in the API (read them in the app archive). **+48 h (14 Nov check):** Trial Reel reach 89 (+5 on day 2), skip 78.4 %, avg 3.0 s, no interactions: finished; not shared to followers |
| Friday the 13th Reel (13 Nov) | "Unlucky 13" (first called "The cruellest 13 seconds"): brainstorm after the pile-of-shame hit (comments + sends come from a shared confession, humour, a "what's yours?" question) → owner picked a **code-only Reel to followers**. 29.8 s: frame 0 = title card with a stopwatch already ticking 59:47 (13 s left) → 1:00:02 while the last piece of Black Cat and Raven (Ravensburger) arrives the wrong way round, bounces, is turned and lands → "2 seconds over the hour. Blame the black cat." → coral 1722 solo 500s finished 1:00:00–1:00:13 (915 puzzlers) → Lucky 1773 (59:47–59:59) vs Unlucky → per-minute chart 50–69 (59:xx 7844 vs 1:00:xx 7254) → "Whatever your line is, what's your closest near miss?". **Published by hand 13 Nov 17:31 Prague** (https://www.instagram.com/reel/DfsDnm4NwIy/, normal Reel, linked, @ravensburgerglobal tagged, music in the app) with an Instagram **caption poll** (options 1–5 seconds 😭 / 6–13 seconds / Never missed (yet), ends after 3 days; CTA line "Vote, then tell us the seconds."). Data re-queried 13 Nov 14:26Z (1:00:xx now 7254). Checks: `check-unlucky24` Sat 14 Nov 18:00, `check-unlucky48` Sun 15 Nov 17:45 (reports `content/reports/unlucky13-check-*.md`). Builder `src/motion/reel-unlucky.ts` + `src/posts/reel-unlucky.ts`, `node tools/motion.ts unlucky <id> [--fresh]`, queries `unlucky-13`, `unlucky-13-boxes`, `wall-500` (now skips embargoed puzzles). Follow-up **Story "300 million pieces: guess the day"** (`stories/story-300m.jpg`, poll sticker Mon 16–Thu 19; ETA ~Tue 17 Nov at ~768k pieces/day). Story planned ~19:30 Prague 13 Nov (`POSTING.md`). Next: milestone post on the 300M day. **+24.5 h (14 Nov check):** reach 576 (0.75× the 2026 Reel median of 766, flattening: 335 at +2.6 h, 546 at +19 h), views 957, avg watch 10.3 s of 29.8 s (35 %), skip 48.6 % (4th best of 7 follower Reels), 33 likes, **1 comment, 2 sends**, 0 saves: watched fine, but the pile-of-shame comment/send effect didn't carry over (carousel at the same age: ~40 comments, ~9 sends). Caption-poll votes are not in the API (owner reads them in the app; poll ends ~Mon 16 Nov 17:30); the one comment (a near miss under a minute) fits no poll option, so future polls need a catch-all. The **300M Story was not found** in the API (only the spreadsheets Story from 13 Nov is live); to keep the guessing game, post it by Sun 15 Nov morning. Report `content/reports/unlucky13-check-24h.md`. **+48.2 h (15 Nov check):** reach **631** (0.82× the Reel median; +55 on day 2, finished), views 1048, 34 likes, **1 comment** (no new), **2 sends** (0.32 % of reach), 0 saves, avg watch 10.5 s, skip 47.9 %. The comment question didn't work (carousel at ~+42 h: 58 comments); poll votes still only in the app. **Pin verdict: keep all three** (reach below every 2026 format median; exact drifting numbers). **300M Story never posted** (no Story in the API since 13 Nov), so no numbers or poll result; recommendation: drop the guessing poll, do only the milestone post (~Tue 17 Nov; optional Monday countdown Story). 1 Reel + 4 pile-of-shame comments still unanswered, replies proposed. Report `content/reports/unlucky13-check-48h.md` |
| Spreadsheets Story (13 Nov) | "We want your spreadsheets": animated 8 s Story (draft `2026-11-13-story-spreadsheets`, lab SW1) asking puzzlers to DM or e-mail spreadsheet samples for MSP's import; **posted by hand 13 Nov ~19:44 Prague** with music (the Story caption field did not show). **+22.6 h (14 Nov check, its last API read; expires ~19:44):** reach **489** (best Story with full-day numbers; teaser 401 at +23 h), views 694, **1 reply** (0.2 % of reach; teaser 2), **4 shares** (teaser 0), 5 profile visits, 0 follows, 332 taps forward, 12 back, 117 exits (24 % of reach vs 32 %), 39 swipes on. Seen well, few replies by API count. The API shows no DM contents or files and nothing sent by e-mail, so **the real result is the owner's hand count of samples** (DMs + e-mail). Hunches (n = 1): sending a file is real work (people may e-mail later); no sticker gave a one-tap first step. Report `content/reports/spreadsheets-story-check-24h.md` |
| Lint (18 Oct) | From the instagram-agent-skill review (not installed, ideas borrowed): search phrases per builder, invisible characters, stock phrases; review in `research_notes/…/external_instagram_agent_skill_review.md` |

## Waiting for the owner

0. **Advent of Puzzle morning list** (`docs/advent-morning.md`): decisions with recommendations, the AD1 gallery,
   and the Close Friends API test Story (`content/labs/STORY-TEST/instructions.md`).

1. **Story test (next session):** post `content/labs/STORY-TEST/story-test-v1.jpg` to Close Friends, screenshot it in
   the viewer (iPhone, Android if possible) and with a default-size 3-option poll; Claude reads the ruler and fixes the
   Story bands (`research_notes/…/story_dimensions_2026.md`).
2. **Confirm the weekly rhythm** (research `growth_strategy_2026.md`): Mon 19:00 Weekly Numbers, Wed/Thu 19:00 data
   story, a rotating 4th slot, Sat ~10:00 community post (+ weekend Stories); 4 posts/week incl. the owner's, 5 after
   a clean 4-week block.
3. ~~Sunday 18 Oct: answer Story~~ posted 18 Oct (new layout: poll vote beside the medians, navy, link sticker zone;
   poll 48/30/22 % in `editorial/learnings.md`). Read its reach/replies within 24 h.
4. Later: Reels intro/outro (LM1), illustration style (IL1, J1). Small questions at the end of `docs/backlog.md`.

## Next steps (in order)

1. **Story device test** → final Story bands.
2. **Insights on Start here** at +48 h (Tue 20 Oct ~17:30): follows and profile visits per reach matter most for a
   pinned intro. **Align per-puzzle medians with the site** (`puzzle_statistics`) before the next quiz.
3. **Weekly Numbers ep. 1 published** Mon 19 Oct ~14:55 (https://www.instagram.com/p/DerS1FsiJCH/, draft
   `2026-10-19-weekly-rc1`, 8 slides, 11 photo tags; first attempt failed on 2 handles that don't exist on Instagram).
   Insights at +48 h. **Animated Story** (`node tools/motion.ts weekly <id>`, 15 s, L1-3 logo stopwatch) posted ~16:10
   with music and a link sticker (bottom right); **read its Story insights before it expires (Tue 20 Oct ~16:00)**.
   **Lesson (19 Oct):** the video's first frame is its preview and ep. 1's was almost blank; the animation now opens on a title card (poster + most-solved boxes) that slides away (16 s, `story-1-video-preview.jpg`). Recaps highlight: pick a cover (owner didn't like ↻; options @bars/@days/@line/@calendar in content/highlights/).
   **Ep. 2 PUBLISHED Mon 26 Oct ~11:00** (https://www.instagram.com/p/De8_0AzCuDa/, `2026-10-26-weekly-rc1`, week 43, 13 photo tags incl.
   brands; first attempt failed on 2 handles not on Instagram, like ep. 1). Animated Story rendered, owner posts it. Owner review added: all
   pair/team members (no +2), labels left, section gaps, pieces in shoutout, biggest-puzzle shoutout with avatar, line-up counting.
   Earlier the same morning: fixed week-on-week (now like
   for like: +1.0 %, was −3.3 %), handles stripped from display names, nameless players skipped on Most solves, wider names. Each new post type becomes a builder in `src/posts/` + an entry in `tools/draft.ts`.
4. **Insights on the first post** after 48 h (`node tools/insights.ts`), first entry in `editorial/learnings.md`.
5. **Fold the agents' house proposals into H4** (shared art palette per ground, family CSS hook, shared geometry/board
   helpers, `heroFitUnit`); keep H1–H3 renderable (owner: keep every lab as reference).
6. Highlights (Start here, Events) once there are more Stories; puzzle subjects from box images (cats vs dogs), weekend challenge format, IL1 style guide, Reels publishing.

## Plan for the next working day

- **Sat 24 Oct ~18:00: Reel "Your extra hour"** (clocks go back in Europe that night; draft `2026-10-24-reel-clock`,
  in review). Owner picked **C** (the hour becomes a piece) over A double-take and B slot machine; round 3 (23 Oct): slower ticks, a one-hour
  rewind (no overshoot), bars that fill from empty, longer holds, Evening in Pisa (example boxes now rotate via `editorial/used-puzzles.json`)
  (`src/motion/reel-clock-{a,b,c}.ts` on the shared `reel-clock-kit.ts`; data
  `src/posts/reel-clock.ts`). Saturday morning: `node tools/motion.ts clock 2026-10-24-reel-clock --look C --fresh`,
  re-check caption numbers, owner approves, post by hand with music. Fri: Wisconsin Story only. Sun: Story "It's
  02:00 again". **Cadence:** research `research_notes/…/reach_cadence_2026-10.md` recommends 5 feed posts/week (incl.
  the owner's), Reels 25–40 %, 2–3 Trial Reels/week, ≥ 20 h apart; decisions.md still says 3: owner to confirm.

- **Partner finder launch Reel PUBLISHED 22 Oct 21:59 (https://www.instagram.com/reel/DezyT4gt_qx/, draft `2026-10-22-reel-partners`) + link Story:** insights at +24 h / +48 h; not pinned (its 44 grows stale). "Find your missing piece",
  ~26 s, event-neutral (no World Series), real UI from a demo server with invented people, "Tap" pointers, link Story
  to /en/partner-finder (its count, 44 events on 22 Oct, is what `partner-finder-events` mirrors). `node tools/motion.ts partners 2026-10-22-reel-partners --fresh` re-queries
  (`partner-finder-events`), renders the MP4 (needs the owner's go-ahead) and the Story still. Post by hand with music;
  make sure some real events have listings first.

- **Thu 22 Oct:** first-Reel insights at +24 h (retention, skip rate, avg watch time, sends; `node tools/insights.ts`),
  re-download its served copy (HD yet?); build the **poll Story** in the house style with a reserved sticker zone
  ("How much longer does a 1000 take you? 2× / 3× / Even more" + link sticker to the Reel), results Story the day
  after; pins verdict at +48 h (swap the postcard quiz for the Reel if it beats the median).

- Story test with the owner; apply the measured bands.
- Tue 20 Oct: Week 42 Story insights before ~16:00 (it expires), Start here insights ~17:30; Recaps cover pick.
- Weekly Numbers ep. 1 is live (19 Oct); read its insights Wed 21 Oct, then plan ep. 2 (26 Oct).

## How the pieces fit

```
queries/*.sql ──src/data/db.ts (ssh, read-only, cached)──► content/cache/*.json
                                         │                  src/data/boxes.ts → content/cache/boxes/ (box images)
lab/<lab>/content.ts + directions/*.ts ──lab/dl1/run.ts (LAB=dl1|dl2|dl3)──► content/labs/<LAB>/ + gallery
src/design/house.ts (variants) + lab/dl4/posts/*.ts ──lab/dl4/run.ts──► content/labs/DL4/<H#>/<post>/ + gallery; lab/dl4/reels/ (HyperFrames)
src/design (tokens, page, svg, house) + src/pieces/jigsaw.ts + src/render (render, qa, meter, server)
content/drafts/<id>/ (draft.yaml, slides/, facts.json, feedback.jsonl) ──src/review/app.ts──► owner decides
src/publish/publish.ts (preflight, R2, containers, publish log) ──► Instagram ──tools/insights.ts──► content/state.sqlite
tools/ai-batch.ts --batch lab/ai{1,2}/batch.ts + lab/ai/core.ts (ComfyUI headless, calm check) ──► content/labs/{AI1,IL1}/
```

Engineer-facing overview of the image and Reel technologies (shareable page): https://claude.ai/code/artifact/b8f714e8-204e-42b4-9018-ba3beee7a52a

Commands are in `README.md` and `docs/runbook.md`. Claude Code workflows are project skills in `.claude/skills/`
(`ig-plan`, `ig-draft`, `ig-insights`, `msp-captions`).

## Local-only material (gitignored, not in the repo)

- `content/ideas/backlog.md` — idea backlog incl. anything player-specific.
- `content/labs/*` — all lab renders, feedback, AI images, run logs.
- `content/drafts/*`, `content/state.sqlite`, `content/cache/*`, `content/do-not-feature.json`, `content/.review-token`.
- `.env` (secrets + local paths), `CLAUDE.local.md` (production access), `.secret-patterns` (hook literals).
