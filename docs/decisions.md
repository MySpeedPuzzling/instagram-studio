# Owner decisions

Answers to the open questions of [the first research report](../reports/MSP%20Instagram%20content%20pipeline.md).
Newest at the bottom. Where a decision overrides the report, the decision wins.

## 2026-10-13: after the first research round

**Database access.** Query production directly as the read-only role (commands in the gitignored
`CLAUDE.local.md`). The role being able to read every table is accepted: the rule is simply that personal
data (e-mails, sessions, …) never ends up in a committed file or a post. No views schema or export needed.
For design iteration, cache query results locally (gitignored) instead of re-querying production.

**Instagram token.** Refreshing it by hand when it expires is fine. If auto-refresh is easy, it's a task
for Claude (the refresh logic already exists in the ig-giveaway prototype).

**AI and models.** AI is welcome for marketing material; the community's dislike of AI is about puzzle
motifs, which we don't generate. The real challenge is design: posts must look good, consistent and not
like AI slop. "Image generation" means the whole visual process, not only diffusion models. All locally
installed models are in scope for labs and for published posts: the posts grow the puzzle community and
never sell directly, so the owner considers non-commercial licences such as FLUX.2 klein 9B's acceptable.
Still record which model (and its licence) produced each asset.
Heavy local jobs (ComfyUI, big Blender/video renders) run only in quiet hours when the owner frees RAM:
ask first.

**Tools.** Claude Code drives everything and may use any tool that helps: programs, binaries, libraries,
open APIs, containers. Prefer open source or low budget, and research the best tool for each job instead
of fighting a tool. ComfyUI can be combined with or replaced by better tools.

**XP share card (rejected 2026-10-12).** The concept was great; the image was low quality and the puzzle
pieces were awful and blurry. Hard requirements: crisp rendering, geometrically correct puzzle pieces.

**Featuring players.** No opt-in consent; we feature players the way MSP already shows them publicly.
Respect the app's visibility rules (private profiles, ranking opt-outs) and keep a do-not-feature list
for anyone who asks to be left out. Players can be tagged via the Instagram handle on their MSP profile
(979 players have one, 881 of them with results, as of 2026-10-13).

**Cadence.** Claude drives the account at 3 posts a week, proposed post by post or in batches. The owner
also posts manually (feature announcements, competition photos, reports) and may ask for design help or a
brainstorm; the pipeline treats those posts as part of the same grid and insights.

**Ideas.** Every post starts with a brainstorm: data-backed ideas with a recommendation. Avoid repetitive
posts that bore people; keep measuring what works; aim for shareable, possibly viral content.

**Local gallery and labs.** Drafts, lab outputs and published posts live in a local gallery (gitignored).
The public repo holds tooling, docs and research only. Expect many Claude-driven design labs.

**More data sources on request.** Loki, Grafana, Prometheus, Traefik logs and Google Analytics are
available if useful; the community mostly cares about puzzle data.

**Motion.** Videos, animations and collages are not a must, but an unused opportunity for Stories and
Reels worth exploring.

**No traffic posts.** No posts based on website traffic (Grafana/Prometheus/Tempo). A WJPC recap uses
puzzle and competition data only.

**Feature explainer videos.** HyperFrames-style motion is also a fit for explaining new MSP features in
short videos: another automatable content type next to the data posts (a hint, not a must).

## 2026-10-13: owner hands over driving; answers to the round-2 questions

The owner delegates execution: Claude drives the next steps and builds, asking only for decisions
(interactively, with a recommendation).

- **Traffic rule:** daily signed-in-player counts count as traffic, so they are not used; use
  solve-based numbers instead.
- **Emoji:** 0–3 functional emoji per caption.
- **Heavy jobs:** Claude pings the owner per batch while a lab type is being measured; once measured,
  that lab type may run overnight automatically when the calm-machine check passes.
- **Image host for API publishing:** a Cloudflare R2 bucket; objects are deleted after publishing.
- **Disk:** keep whatever models are needed and download what labs need. Notify the owner when free
  disk drops below 30 GB.
- **Disclosure:** none. No bio statement and no proactive AI flag; Instagram's own detection may
  still label hosted-model images.
- **Juniors:** treated like everyone else under the app's visibility rules.
- **Recompression test:** no private or test account and no test posts on the main account. Measure
  Instagram's recompression from posts already published (served copies vs the originals on disk).

## 2026-10-13: creative formats

- **The feed is not only data posts.** Data is roughly a third; the rest is visual, community and fun
  (collages, puzzle spotlights, quizzes, cartoons, seasonal art, Reels).
- **No player photos.** Players' finished-puzzle photos are not used in posts (collages, mosaics or otherwise).
- **Box images: yes, credit the brand.** Puzzle box images from the MSP catalogue may be used for spotlights,
  quizzes, collages and mosaics, naming/tagging the manufacturer; remove if a brand objects.
- **Prototype all four creative families:** box-image collages and mosaics, puzzle of the week + quiz,
  cartoons and seasonal art, Reels/motion.

## 2026-10-13: private profiles, member features, quizzes, first AI batch

- **Private profiles are excluded from everything**, including anonymous aggregates: every query that feeds a
  post filters out players with a private profile (`player.is_private`). Hidden profiles are never disclosed.
- **All other data may be used**, including collections, wishlists and members-only features (predictions,
  difficulty, tiers, badges, streaks): MSP owns the data, and posts can advertise member features.
- **Quiz credits:** clue slides credit the brand ("Mystery puzzle · Ravensburger"); the answer slide names the puzzle.
- **First AI image batch approved for tonight** (series backdrops, material textures, spirit animals,
  layout-to-scene), on a calm machine, one model family at a time, resources logged.

## 2026-10-14: visual direction from the first lab round

Owner feedback on DL1 (styles) and DL2 (formats); details in `content/labs/{DL1,DL2}/feedback.jsonl` (local).

- **Favourite look: D5 Race Clock** (navy ground, white text, charts). Close second: **D2 Poster Numbers** (bold
  colour grounds, catching). **D9 Chapter Recap** works for Stories (D9-1 and D9-5 best). The house system builds on
  these.
- **No plain white grounds as the main look** (D1, D3 feel boring; if white is used, add depth: subtle shadow or a
  same-hue gradient). **No pastel, cream, beige or yellow grounds** (D6, F1, F2, D9 yellow are off brand).
- **Use more of the brand palette**: navy/grey, coral/pink, sky blue and indigo/purple, rotating; purple is an
  accent, never the primary colour for everything (D8).
- **No-go:** D4 box lid, D6 puzzle mat, D7 house-illustrated icons (read as AI-generated), D8 zine; the D2-8 puzzle
  header; the small clock icon top left (D5).
- **Illustrations:** cute outlined objects and characters read as AI art (D7, most of F3). Keep the funny-facts
  concept; illustrations built from puzzle pieces and real arrangements (F3-4/5 edges first/last, F3-6 sorting the
  sky) work. The cartoons themselves are loved ("funny and makes sense") and can stay, but must lose the
  "aha, AI-generated" feeling: restyle them so they don't look like generic AI clip art.
- **The illustration style itself is open for reconsideration**, possibly for the whole MSP website too (the current
  "semi-flat outlined" house style from the website, originally generated with ChatGPT, is what reads as AI).
  **AI illustrations are allowed**; the goal is a refined, distinctive style. Explore it in a dedicated
  illustration lab later (IL1); a winner may be proposed for the site. IL1 uses **local models only** (no hosted
  comparison for now).
- **White grounds are "okayish"** when they get depth (gradient and/or shadows); pastel/cream stays out. Once the
  house design is set, the content from all labs gets combined into it.
- **Content and concepts are approved across the board**: the data posts, box walls and the 1,000-puzzle mosaic
  (F1-6/7/8 awesome), puzzle of the week and quizzes, funny facts, Reels.
- **Reels: confirmed.** Use HyperFrames more, incl. feature reveals; fill the whole 9:16 frame; music later.
- **Logo:** slightly bigger everywhere; on dark grounds use the outlined logo (white outline around the mark, like
  `assets/brand/email-logo.png`) instead of a white circle.
- **Consistency:** one recognisable brand design across the feed matters (the owner's own photo posts will be
  mixed in occasionally).

**Compute budget.** This Mac's CPU, GPU and RAM are the limit for now (a bigger machine may come
later). Every prototype and lab records the resources it used. Heavy runs happen on a calm machine, with
Docker and other unneeded apps turned off.

## 2026-10-16: branding in the footer

- **Branding more notable** (owner): every post promotes MSP. The house footer sets **myspeedpuzzling.com** in bold
  ink (32 px) in the source line, leading the line when a slide's source doesn't name the site, and the outlined logo
  grows to 112 px (≈ 1.8× DL1). Reels carry the same lockup in their header (logo 100 px).

## 2026-10-16: priorities and keeping the labs

- **Next goal, most important: decide the house style** (DL4: H1/H2/H3, per-slide feedback, what we use), in a fresh
  session dedicated to it. Decisions on Reels (intro/outro, LM1) and illustrations (IL1, J1) come later.
- **Keep everything in the labs** as a reference: never delete lab renders, variants, AI images or feedback, and
  don't remove losing variants from the code; the chosen style becomes the default, the others stay renderable.
  Keeping them on this Mac only is fine (no backup needed): they are a reference and inspiration, not an archive.

## 2026-10-17: house style direction (DL4 round 1)

- **H1 and H2 liked; H3's design rejected** (its content and post ideas stay; its idea of colour by post type moves
  into the posters).
- **Combine H1 + H2 → H4** (`VARIANTS.H4`): H1's navy timing board for data and image slides, H2's two-piece puzzle
  poster only on covers and single big facts ("not every slide, but some of them; the profile grid reads unified").
- **Text colours:** no third text colour (the lavender-blue kickers/labels in H1 mixed with white and grey). Two text
  colours: white + one grey on navy (ink + one secondary on colour grounds); coral only for highlights. Purple stays
  in the poster tops and chart second series, not in text.
- **One navy, not two** (H1 mixed #2b3445 and #222a38). Owner: "think about brand but contrast is important too";
  compare in DL4 K1 (navy A brand vs B deep) before deciding.
- **Poster top colour by type of post** (H3's idea), several colours allowed: data desk and atlas sky, the week
  indigo, milestones and events coral, puzzles ocean, funny facts green as a trial (K1 compares green / coral / sky).
- **Poster seam shape** to be improved: five cuts to compare in K1 (grid4 as today, bold3, classic4, drip4, tilt4).
- **Refined the same day:** "nearly everything in H1 is really great, just fine-tune what I mentioned; H2 as the
  facing first slide for titles, H1 for the other slides." H4 therefore makes only a post's first slide a poster
  (`posterSlides: 'first'`); later big-fact slides use H1's navy layout.
- **Data + visualisation together** is what the owner loves: posts with charts, boards, images, never just text.
- **Fine-tuning happens in real drafts.** The system remembers feedback and applies it to all future posts:
  `editorial/standing-feedback.md` (read first by every draft and revision; general review notes are added there).
  Every draft proposes the caption and alt text; tone: **a friendly speed-puzzling community, heavily data-driven**.
- **No green** (owner, same day): funny facts and timely stories take coral posters (the brand accent, shared with
  milestones and events). Brand vs deep navy and the seam shape remain open in K1.
- **Purple headings back** (owner reverted the same day): kickers, board headers and labels keep H1's purple
  (indigo-300 on navy, indigo-800 on coral/sky posters); the concern was "never too many colours", not the purple.
  Text palette in H4: white titles, grey body, purple kickers/labels, coral highlights, nothing more.
- **Seam shape: the original cut** (grid4, K1-9; owner same day). H4 keeps `seam: 'grid4'`. Only brand vs deep navy remains open.
- **Navy: B, deep navy #222a38** (owner same day, after the A/B comparison). **H4 is the MSP house style**
  (`HOUSE` in `src/design/house.ts`); all DL4 choices are settled.

## 2026-10-17: no hashtags

- **Never add hashtags** to captions (owner: "they seem obsolete and have no impact"). Enforced in
  `src/captions/lint.ts` (error) and therefore in the publisher's preflight; `msp-captions` writes searchable words
  into the caption text instead. Supersedes the 2–4 hashtag policy of the voice playbook (§9).
- **Confirmed by research** (owner asked to decide from it): Mosseri repeatedly says hashtags don't raise reach;
  2026 measurements show about ±2 %; keyword-rich caption text helps search as much or more. Decision: no hashtags,
  searchable words in the caption; no A/B test (best case is noise). Note: `research_notes/…/hashtags_2026.md`.
- **Revised the same day after a closer look at the research:** hashtags don't drive reach, but they still label the
  topic for search and categorisation at no cost. Decision: **3–5 specific topic labels on the last line** (never
  generic, none in the hook or Stories), plus the searchable words in the caption text. The lint errors above 5 and
  warns below 3.

## 2026-10-17: first post, rhythm proposal, Stories

- **First pipeline post published** (Sat 17 Oct, approved by the owner): "Which is faster? The postcard trio",
  https://www.instagram.com/p/Del3tI6jfM0/ (4 slides H4, @ravensburgerglobal photo tag + mention, 4 topic hashtags).
  Follow-up Stories: poll today, answer tomorrow.
- **Strategy direction (owner):** Monday weekly recap, weekends interactive (strongest community activity), the rest
  flexible; start at 3–5 posts a week, more when the data supports it; long-term building with added value, never
  slop. The research proposal (`research_notes/…/growth_strategy_2026.md`: 4/week incl. the owner's posts, Mon 19:00
  Weekly Numbers, Wed/Thu data story, rotating 4th slot, Sat ~10:00 community post, decision rules for more) is to be
  confirmed next session.
- **Cats vs dogs on hold** until puzzle subjects come from the box images (title matching misses pictures).
- **Story bands** from research (key text and stickers in y 200–1720); the owner will verify with the ruler test frame.
- **Keep everything learnt for future posts, Reels and Stories:** `editorial/standing-feedback.md` is the rulebook every
  draft reads first.

## 2026-10-17: giveaways and the Advent of Puzzle campaign (owner's brief for the overnight session)

- **Advent of Puzzle is the owner's chosen campaign** for December 2026: four Advent weeks, a quiz Monday to Saturday
  (days 1–6), a Sunday draw of one winner among everyone who answered that week's quizzes correctly, for a voucher;
  4 × (6 quizzes + 1 draw). It runs alongside the normal posts and must fit the long-term strategy (weekly rhythm, real
  value, never slop); quizzes in the house style, built from MSP data and box images.
- **Answers via the day's Story** (preferred; the Story's 24 h life is fine, even better). Answers don't need to be
  hidden; comments on a feed post are an acceptable fallback.
- **Claude Code collects every day before the Story expires** and saves the list of correct answerers (local store,
  audit trail per day), **draws on Sunday** from the week's saved lists, and drives the whole flow with scheduled jobs on
  this Mac. **The owner only approves what gets published.** Replying, hiding, deleting, messaging and publishing need
  the owner's explicit approval; the automation is read-only until then.
- **Eligibility rule, prize, answer route details, quiz types and the visual variant are open** (morning list in
  `docs/advent-morning.md`; design in `docs/ideas/advent-of-puzzle.md`).
- **Heavy local jobs were allowed for the night of 17 Oct** (calm check passing, resources logged, one at a time).

## 2026-10-18: profile (after the one-off profile check)

- **Name field stays "MySpeedPuzzling".** We're more than puzzle times: a puzzle community with times, stats and
  competitions. Search words go into the bio instead.
- **Bio (B1):** "Every solve counts ⏱️ The speed puzzling community: times, stats and competitions from 11,000+
  puzzlers in 86 countries. Join us, it's free 🧩". Tone: friendly community, not selling; the goal is reaching more
  puzzlers. Numbers are registered players without a private profile (11,780 on 2026-10-18) and their countries (86),
  rounded down; re-count before any later bio change. No "biggest" claims unless they can be shown.
- Nothing pinned and no highlights yet: proposals in `research_notes/MSP Instagram content pipeline/profile_audit_2026-10-18.md`.
- **Pinned posts are evergreen** (owner, "my big concern is the rapidly growing and outdated numbers"): Instagram can't
  replace a published post's images, so a pinned post uses rounded-down floors that stay true as numbers grow
  ("11,000+", "80+ countries"), no time windows in headlines, a footer "Oct 2026, growing daily", and a caption line
  "Numbers as of October 2026 and growing every day; we'll refresh this post now and then." Refresh by re-posting
  (about yearly, or when a floor is far behind), re-pin the new one, archive the old. Current numbers go in a
  "Start here" Story highlight that is updated monthly.

## 2026-10-26: Recaps highlight

- Name **Recaps** (fits under the circle; covers weekly and monthly reports).
- Holds the **last 4 weekly recaps + the latest monthly report**; the owner removes older ones on Mondays (highlights
  play oldest first and can't be reordered). Steps in `docs/runbook.md` (Weekly Numbers, step 4).
- Cover proposal (owner still choosing): navy #222a38 background, generator piece with all tabs outward
  (`tools/highlight-covers.ts --out`), white icon; piece colour by post type (Recaps indigo, Quizzes coral).

## 2026-10-27: "The grind" Reel (MSP facts)

- Concept **A, "Same puzzle. N times."**: the record grinder's curve (steep first tries → zoom out to the long tail,
  personal bests as coral generator pieces), then the community curve (2nd / 5th / 10th solve) and "any size, same
  curve"; ends on a question to the viewer. Idea and data in `docs/ideas/reel-grind.md`.
- Real names allowed (featurable players only). **Unboxed solves are excluded** from the grind and the curves.
- The curve **starts at the first logged solve as it is**, even when its time looks round (owner: keep it).
- The unboxed repeat (a Christmas puzzle solved again and again without the box picture) gets **its own December Reel**.
- **Look L1 "Staircase"** for the whole Reel (lab GR1): every solve a dot, personal bests as coral generator pieces on a
  coral step line; splash = the box mounted under the hook. Builder `src/motion/reel-grind.ts`.

## 2026-10-29: achievements launch Reel

- A **Reel** (+ Story share with a link sticker) launches the 5 new achievements; idea and facts in
  `docs/ideas/reel-achievements.md`.
- **Wait for the final badge art** before any lab or key frames (no stand-in art); start when the app session reports
  the art approved.
- **Reveal pieces (2026-10-29):** the lab shows both variants side by side: the app's shipped last-piece reveal
  ported as is (its own cut) and the same motion with pieces from `src/pieces/jigsaw.ts`; the owner picks after
  comparing. No exception to the pieces rule until then.
- **Look (2026-10-29):** L4 "Reveal → shelf": every new badge assembles through the app's puzzle reveal with its rule
  (L1), then the five fly onto the shelf and land in lit sockets (L2); close on the full shelf with the link. Copy
  names only the new ones (no count of the existing badges).
- **Reveal cut (2026-10-29):** owner left it to Claude → **A, the app's shipped cut** (what players see, already
  ported); the pieces rule's exception covers the app's own UI only. Each badge also steps Bronze → Diamond with its
  rule's number (Claude's addition, easy to drop).
- **Ending + numbers (2026-10-29):** the Reel ends on "open your profile on myspeedpuzzling.com and reveal them" (the
  app sends no notification; new tiers wait as "?" seals with a "Reveal them" call-out). Holder counts go only into the
  follow-up Story (query `achievements-new-holders`, re-run fresh on the day), never into the evergreen Reel.

## 2026-11-01: first monthly recap (October 2026), Stories, Reel pace

- **Monthly recap = carousel + Reel.** Carousel "October report" Sun 1 Nov 19:00 Prague, built on the DL4 colour
  mosaic (H4-26/27/28: the month's 1000 most-solved puzzles sorted by colour into one piece, zoom-in, by brand) plus a
  report cover and the record-month chart. A **regular** (not Trial) Reel on the same topic later that week, as a
  different visual experience (the boxes sorting themselves by colour), since followers must not miss anything.
  **Counting (owner, 2026-11-01): results logged in the month, matching MSP's statistics page** (the site showed 43 861
  for October, the first draft 34 360 "finished in October"); private profiles still excluded, so the post sits ~0.3 %
  below the site. Weekly Numbers keeps "finished in the week" (its boards need it). October's jump came from members
  logging older solves for the achievements (week of 12 Oct); the caption says so ("to unlock badges", owner wording).
- **Weekly Numbers moves to Mon 19:00** when a monthly recap goes out the day before (24 h apart).
- **Stories only point and add an action**, never hold unique information (standing rule). This supersedes the
  2026-10-29 note that holder counts go "only into the follow-up Story".
- **Reels: less information noise, slower reading** (viewers' feedback relayed by the owner): replaces the 2026-10-21
  "data-dense Reels" rule in `editorial/standing-feedback.md`.

## 2026-11-01: monthly Reel ("October in 1000 puzzles")

- Owner picked concept **A "The Shuffle"** from lab MR1 (C "1000-piece puzzle" read as clunky/too sharp) and wrote the
  script: splash → clear → top 10 placed one by one → burst → edges first → colour waves → back to the splash. Refined
  to **No. 1–3 slow (name, brand, puzzlers) + No. 4–10 fast (rank + brand)**; one fact on a solid backing. Script in
  `docs/ideas/reel-month-colour.md`; builder `src/motion/reel-month.ts`.
- **October Reel goes out as a Trial Reel (non-followers only), its Story version to everyone** (owner, 2026-11-01
  evening). Followers still get the whole animation: the Story is the same 27 s piece with a link sticker to the
  carousel, kept in the Recaps highlight; and they saw the carousel the same day, so a regular Reel would have been
  the second October post in their feed within hours. "Auto-share to followers if it performs well" on. Narrows the
  "no Trial Reels for content followers should see" rule: allowed when the followers get the same content in a
  Story kept in a highlight.

## 2026-11-04: missing-piece Reel, AI art

- Midweek humour Reel **"WHERE IS IT?"** (concept A "The search", `docs/ideas/reel-missing-piece.md`): data = notes that say
  a piece was missing (negations left out), cats vs dogs mentioned in notes; the hiding places are jokes, never stats.
- **Illustrated scenes use AI paper-cut stills** (IL1 I2 recipe), owner pick after comparing code shapes, photoreal stills
  and WAN 2.2 image-to-video. Photoreal video looked convincing (a cat clip) but costs ~34 min per 3 s clip on the M3 Max
  (24 GB footprint, swapping): not for regular posts on this machine. Stills: ~3–4 min each.
- Posting format stays a **Reel** (owner offered a post instead; Reels are the non-follower lever).


## 2026-11-12: "pile of shame" funny fact (Thursday Did-you-know)

- **Private collections may feed aggregates that name nobody** (owner: "if we do not present names we can work with
  private collections"). Collections marked private still never appear as named or identifiable content; profiles
  marked private (`player.is_private`) stay excluded from every query, aggregates included.
- **Funny facts are funny in tone, not only in the fact**: headlines, asides and the caption joke along with the
  numbers ("we did the math nobody asked for", "snacks not included"); the data stays exact.
- The biggest pile gets an open question ("Who is this puzzle collector? Is it you?") without naming anyone.
- Visual directions in lab **SH1**: A dusty AI1 shelf with real boxes (Claude's pick), B code-built heap of boxes.

## 2026-11-12: pile-of-shame Reel (owner brief, autonomous night run)

- Owner asked for a Reel on exactly the carousel's topic and data, **for non-followers (Trial Reel)**, with a free hand
  on scenario and tools. Built: concept A "This weekend" time-lapse (`docs/ideas/reel-pile-of-shame.md`); awaiting
  the owner's review, nothing posted.
- Claude's choices, open to change: photoreal shelf (continuity with the carousel) instead of the paper-cut Reel
  style; the day counter and excuses are jokes, the three numbers are data; giants and the pile ladder stay in the
  carousel. Local first/last-frame video gave a usable time-lapse in 23 min at 576×720 (lab SH2): cheaper than the
  34 min clip of 4 Nov and controllable, since it is played as frames by the timeline.

## 2026-11-13: Friday the 13th Reel, countdown Stories

- **Reel "The cruellest 13 seconds"** (owner pick from the brainstorm after the pile-of-shame hit): code-only Reel to
  followers, the stopwatch ticks from frame 0, ends on a comment question. Builder `src/motion/reel-unlucky.ts`.
- **Countdown teaser Stories may carry the running count** (exception to "Stories only point and add an action"):
  the 300 million pieces "guess the day" poll Story; the milestone post on the day carries the numbers.

## 2026-11-13: "Your spreadsheets, wanted" Story (import samples)

- MSP is building import for times and collections kept in spreadsheets; a Story asks spreadsheet keepers to **DM the
  file or e-mail it** (owner: Instagram DMs do carry XLSX). The address comes from gitignored `content/contact.json`.
- Owner picked **concept B "WE WANT YOU(R SPREADSHEETS)"** from lab SW1, **combined with A's siren**: an animated
  8 s Story (coral beacon beams sweeping behind the headline, blinking siren and cursor; `src/motion/story-spreadsheets.ts`,
  `node lab/spreadsheets/run.ts --video`). Format: Story only (no feed post).
- **Kicker headers removed from every post, Story and Reel** (see standing feedback).


## 2026-11-15: import launch carousel ("Break it. (Gently.)")

- Spreadsheet import went live on MSP on 15 Nov (free for every account). Launch = a **carousel** (owner's hunch,
  Claude agreed: the audience is followers who keep spreadsheets, the post needs reading, and recent carousels beat
  follower Reels on reach), published the same evening. A Reel of the flow can follow later as a Trial Reel.
- Owner picks: cover **"Break it. (Gently.)"** (over "WE WANT YOU(R HELP)"); the build size as **"75 000+ lines of
  code" + "46 000 lines of tests"** (verified on GitHub: PRs #344–#374 without #349 add 76 846 lines of app code,
  45 931 of tests, 11 837 of translations, 7272 of docs; translations and docs are not counted as code); the
  **sandbox only by DM** (no address on the slides; the owner copies a tester's login over by hand).
- Claims stay within what the app session confirmed: .xlsx, .csv, .tsv or a Google Sheets link (**not** Numbers,
  .xls or .ods); results solo/pair/team, owned puzzles, wish list; never added twice; Undo. Nothing is claimed as
  "tested by players". Steps drawn in code (no screenshots: the flow changed five times on launch day).
- New query `import-backdated` (results added through the form with a solve date over 30 days earlier, last 12
  months); code numbers come from `gh` into the `github-import-prs` fact (cached in content/cache).
- Value examples on slide 3 checked against the app's parser tests (app session's caveat): `8min`, `1h23`, `Sept 2020`
  and `13x99` read as shown; `1:40ish` has **two readings** (1 h 40 min or 1 min 40 s, asked once per column), so the
  slide says "hours or minutes? It asks once." instead of "1:40:00". Feature examples on slides come from the app's
  tests or guide, never from design docs alone.

## 2026-11-16: audio for automated Reels and Stories

- **No credit or attribution, anywhere** (owner): MSP is run as open source, not for revenue, but no post, caption or
  profile carries a "Powered by …" or track credit. So any source whose licence requires a credit is out:
  **Stable Audio 3 / Stable Audio Open** (Stability Community Licence asks for "Powered by Stability AI"), CC BY
  tracks or sounds (Freesound: CC0 only), Incompetech's free tier. Still in: ACE-Step 1.5/XL (MIT), own SFX,
  Freesound CC0, Pixabay (tracks without the Content ID shield), Mixkit, Meta Sound Collection, Epidemic Sound
  Business (paid). Research: `reports/Automated Reels and Stories audio.md`.
- **Audio is mixed into the video by default** (owner, 16 Nov): Reels and video Stories get a fitted, mastered
  music bed (+ SFX) inside the MP4, so they can be published by the API with no app step. Instagram music added in
  the app only for an occasional trend-driven Reel. Story stickers stay manual.
- **ACE-Step 1.5 test night approved for 16 Nov** (heavy-job rule: the owner calms the Mac and gives the go first);
  ~20 clips (cozy, playful, ticking clock, celebratory), results in a lab gallery for Works / Unsure / No-go.
- **First library: free.** 30–50 tracks from Meta Sound Collection + Pixabay (no Content ID shield) + Mixkit,
  tagged locally, each approved by ear. Epidemic Sound not now.
- **Magenta RealTime 2 is acceptable** (owner, 16 Nov): its weights are CC-BY-4.0 but Google claims no rights in the
  outputs, so the music it makes needs no credit. Never commit or redistribute its weights (the repo is public).
  Second candidate after ACE-Step; it's a live-jam model (text/audio/MIDI steering), not a fixed-length generator.
  Research: `reports/Local audio models and practice.md`.

## 2026-11-18: music tailored to every post

- **The music always matches the Reel/Story** (owner): its story and its background/aura, not a generic bed. Every
  Reel and Story gets its own music brief written from its storyboard (story, mood, visual aura, key moments,
  length) → 3–4 ACE-Step XL candidates fitted to its cues; the owner picks by ear with the draft. Kept across posts:
  the MSP signature, the reactive SFX, a house touch (woodblock / soft pluck) where it fits. Themed posts (Halloween,
  Advent, …) follow the same rule. Recurring formats (weekly recap) keep a familiar base, adapted to the week.
- **Generation runs only after the owner's go, each time** (owner): the brief comes with the draft; Claude asks
  before every generation run (heavy job, ~10–15 min GPU per post; Docker off). No nightly automation.
- **Audiobox Aesthetics (CC-BY-4.0) allowed as an internal ranking tie-breaker** (owner, 18 Nov): its attribution
  sits only in a repo licence notice, never in a post; its weights are never committed; nothing of it goes into the
  music. Per-post generation for the three report briefs approved for 18 Nov night (Docker off, one at a time).

## 2026-12-01: humanizer pass on every text

- **Every text a reader sees goes through the `humanizer` skill** (owner): github.com/blader/humanizer v4.0.0,
  installed globally in `~/.claude/skills/humanizer` (update: `git -C ~/.claude/skills/humanizer pull`, then read the
  diff before using it). MSP rules win where they differ: facts, hook, closing question, hashtags and 0–3 functional
  emoji stay (`msp-captions` skill). The caption lint warns on the humanizer tells it can detect.

## 2026-12-05: app loading spinner

**SP1 candidate A (Sweep) chosen** for the iOS + Android apps' page-loading spinner: the exact logo, only its minute
hand and ghost trail run one lap per 1.0 s; the still frame is the plain logo. Files in `content/labs/SP1/A-sweep/`
(generator `lab/spinner/build.ts`); handed to the speedpuzzling.cz app session.

## 2026-12-06: Czech TV visit Reel (lab TV1)

- **Real-footage Reel from the ČT2 *Dobré ráno* visit (9 Nov)** (owner): two team world champions from the MSP
  community on live TV (500-piece solve, a 99-piece duel against the hosts, puzzle chess), plus the owner's backstage
  clips and photos. Story: TV banned advertising on air, so MSP couldn't be named and sent the champions instead.
- **Original Czech voices with English subtitles**; music under the montage, ducked under the voices (owner).
- **Both champions are invited as collaborators** and tagged; handles from their MSP profiles (owner).
- **Broadcast footage: the owner confirms it may be used**; credited on screen ("ČT2 · Dobré ráno") and in the caption.
- Look (from research, `lab/tv/build.ts`): broadcast in a square panel over a blurred copy, our own footage full-bleed
  (cutting between them keeps the Reel original for Instagram), phrase subtitles, hard cuts with 2–3 whips + whoosh,
  ~110 % punch-ins on key lines, split-screen VS at 6× speed for the duel, hard cut to the brand end card.
- **Built in quiet hours** (owner, 23:15): the overlay pass hit the memory limit with Docker's VM up; the owner reviews
  in the morning. One story, many pieces: main Reel first, then a clip series (one moment each) over ~2 weeks.

## 2026-12-08: background publishing of approved posts

The owner wants to close Claude Code and still have approved posts go out on time. A plain launchd job
(`com.msp-instagram.publisher`, `tools/scheduled/publisher.ts`, no LLM) publishes drafts the owner approved with a time
(status `scheduled`) through the normal publisher with all its checks; it re-checks featured players right before
posting, catches up a missed slot when the Mac is back (if the draft allows it, daytime only, one post per series
every 18 h) and schedules the +24 h / +48 h checks itself. This is the standard for every approved post with a publish
time from now on. Unattended Claude still never publishes or replies.


## 2026-12-14: the app launch (iPhone live, Android in closed testing)

- **Launch carousel with the A1 words** "Puzzlers, we have an app."; the owner then asked for a whole phone (no jigsaw cuts) and a more
  striking screen, so the cover is now A4: the real welcome screen on a big turned phone (lab APP1, `src/posts/app-launch.ts`); it goes out **as soon as it's
  ready**, right after the owner's OK. The puzzler types carousel keeps its slot (Tue 15 Dec 18:30).
- **The big push waits for Android:** now only Instagram, the website and a short newsletter item. Facebook groups, Reddit,
  Discord, clubs and creators when both apps are out.
- **No footage for now:** carousel and Stories are made from app screens.
- **The feature request "An android/iPhone app" is marked completed** (owner, 14 Dec; through the app's console command).
- **QR code with the joke on the last slide** (owner, through the app session): it's on the phone you're holding, show it to a friend.
  Link `/get-app?from=qr`; the bio link stays the main way.
- **Android wording:** "in testing and comes next", no date (the app session, 14 Dec: only the Play store page is in review).
