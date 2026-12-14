// APP1 lab: the MySpeedPuzzling app is on the App Store (owner 2026-12-14). Covers to choose from, the recommended launch
// carousel, two Stories and the covers of two later posts.
//
//   node lab/app-launch/run.ts            # renders content/labs/APP1 and its gallery
//
// The owner picked A1 (2026-12-14). The phone, the carousel and Story 1 live in src/posts/app-launch.ts (notes on the captures
// and Apple's rules too); this lab keeps the other covers, Story 2 and the later ideas.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FEED, GROUNDS, HOUSE, HOUSE_CSS, STICKER_STORY_SAFE, X0, X1, activateVariant, frame } from '../../src/design/house.ts';
import { escapeHtml as h, fmtInt, page } from '../../src/design/page.ts';
import { HOLE, appSlides, appStory, buildAppSpec, coverArt, crooked, device, loose, phone, poster, stage, text as p } from '../../src/posts/app-launch.ts';
import { metered } from '../../src/render/meter.ts';
import { createRenderer, type FrameKind } from '../../src/render/render.ts';
import { ROOT } from '../../src/render/server.ts';
import { LAB_NAV_CSS, labNav } from '../../src/review/nav.ts';

const LAB = 'APP1', DIR = join(ROOT, 'content/labs', LAB), URL = `/content/labs/${LAB}`, INK = '#1d2433';
mkdirSync(DIR, { recursive: true });
const { spec } = buildAppSpec({ fresh: false }), LENT = fmtInt(spec.lent);

// ---------------------------------------------------------------- frames
interface Frame { id: string; html: string; frame: FrameKind; note: string }
activateVariant(HOUSE);
const CORAL = GROUNDS.coral.bg, launch = appSlides(spec);
const K = ['Slide 2: the website and the app are two pieces that fit; nothing to set up again.', 'Slide 3: what the website can’t do.', 'Slide 4: the picker (works without a membership).', 'Slide 5: predicted time (members).', `Slide 6: lending (members), with the number of puzzles on loan right now (${LENT}).`, 'Slide 7: version 1.0, said out loud. Sets expectations and asks for feedback.', 'Slide 8: where to get it, Android, and who to send it to.'];

const frames: Frame[] = [
  ...(([
    ['A3', 'New (owner: the phone stays whole): the app’s real welcome screen, straight, with the balloons missing.', 60, (s: number) => stage(FEED.footRule, device({ x: X0, y: s + 60, w: 520, img: 'welcome', hole: HOLE })) + loose({ img: 'welcome', hole: HOLE, cx: 812, cy: s + 330, size: 215, rot: 10 })],
    ['A4', 'The cover: one big turned phone rising over the seam, the balloons next to it.', 60, coverArt],
    ['A5', 'New: three real screens, the welcome screen in front, the balloons flying in.', 60, (s: number) => stage(FEED.footRule, device({ x: 96, y: s + 120, w: 400, img: 'picker', rot: -11, dim: 0.12 }) + device({ x: 584, y: s + 120, w: 400, img: 'year', rot: 11, dim: 0.12 }) + device({ x: 305, y: s + 20, w: 470, img: 'welcome', hole: HOLE })) + loose({ img: 'welcome', hole: HOLE, cx: 840, cy: s + 440, size: 195, rot: 12 })],
  ] as Array<[string, string, number, (s: number) => string]>).map(([id, note, gap, art]): Frame => ({ id, frame: 'feed', note, html: poster({ lines: [['Puzzlers,', 104], ['we have an app.', 118]], dek: 'MySpeedPuzzling is on the App Store.', gap, art, src: 'iPhone now, Android next' }) }))),
  { id: 'B1', frame: 'feed', note: 'Cover B: pays off the Advent Reel (“Knock knock… the biggest ones are still coming”). Works best as a Story.',
    html: poster({ lines: [['Knock knock.', 134]], gap: 70, art: s => p(s + 110, 60, 'Who’s there?', { align: 'right', color: 'var(--g-soft)', weight: 600 }) + p(s + 200, 120, 'App.', { weight: 800, lh: 1 }) + p(s + 350, 60, 'App who?', { align: 'right', color: 'var(--g-soft)', weight: 600 }) + p(s + 450, 164, '<span style="white-space:nowrap">App Store.</span>', { weight: 800, lh: 1, color: 'var(--c-hot)' }), src: 'now on iPhone' }) },
  { id: 'C1', frame: 'feed', note: 'Cover C: leads with the puzzler’s own questions (the App Store listing’s angle). Best for people who don’t know MSP yet.',
    html: poster({ lines: [['Who still has', 116], ['my puzzle?', 116]], dek: 'The app knows. It’s on the App Store now.', art: s => phone({ x: X0 + 30, y: s + 74, w: 520, img: 'lent', bottom: FEED.footRule }) + p(s + 250, 56, 'Lent to<br>Grandma.', { x: 700, w: X1 - 700, weight: 800, lh: 1.05, color: 'var(--c-hot)' }) + p(s + 400, 36, 'Since when, and which one. It’s all written down.', { x: 700, w: X1 - 700, color: 'var(--g-soft)' }), src: 'iPhone now, Android next' }) },
  ...K.map((note, i): Frame => ({ id: `K${i + 2}`, frame: 'feed', note, html: launch[i + 1] })),
  { id: 'S1', frame: 'story', note: 'Story 1, launch day: link sticker goes into the empty band under the badge.', html: appStory() },
  { id: 'S2', frame: 'story', note: 'Story 2, the day after: the one-reply ask (our best Story so far used the same pattern: 36 replies).',
    html: frame({ ground: 'navyDeep', kind: 'story', kicker: '', device: 'piece', src: 'version 1.0, with love', body: `<h1 class="h-title" style="top:222px; font-size:108px; line-height:1.02; letter-spacing:-0.02em; font-weight:800; white-space:nowrap">Got the app?<br><span style="color:var(--c-hot)">What’s crooked?</span></h1>
      ${p(480, 44, 'It’s our very first version. Tell us what feels odd, slow or missing.', { color: 'var(--g-soft)' })}${crooked(X0 + 2, 690, 180)}
      <div class="h-abs" data-qa-bg="${CORAL}" style="top:1330px; background:${CORAL}; border-radius:14px; padding:34px 36px 38px; box-sizing:border-box; text-align:center"><p style="margin:0; font-size:60px; font-weight:800; line-height:1.1; color:${INK}">Reply to this Story</p><p style="margin:10px 0 0; font-size:40px; font-weight:600; line-height:1.2; color:${INK}">One sentence or a screenshot is plenty</p></div>` }) },
  { id: 'L1', frame: 'feed', note: 'Later, ~Sat 19 Dec: funny-facts carousel on lending. The joke is the send reason.',
    html: poster({ lines: [['MISSING', 190]], dek: 'Last seen at a friend’s house.', art: s => p(s + 120, 250, LENT, { weight: 800, lh: 1, color: 'var(--c-hot)' }) + p(s + 385, 54, 'puzzles are out on loan right now.', { weight: 700 }) + p(s + 560, 44, 'Send this to whoever still has yours.', { color: 'var(--g-soft)' }), src: `Data: myspeedpuzzling.com` }) },
  { id: 'L2', frame: 'feed', note: 'Later, 25 Dec: the Christmas Day post. The answer comes from real solve times.',
    html: poster({ lines: [['Unwrapped', 124], ['a puzzle?', 124]], dek: 'See how long it takes before you start.', art: s => phone({ x: X0 + 30, y: s + 74, w: 520, img: 'prediction', bottom: FEED.footRule }) + p(s + 230, 60, 'Scan the box.', { x: 700, w: X1 - 700, weight: 800, lh: 1.05, color: 'var(--c-hot)' }) + p(s + 390, 38, 'Real times from real puzzlers.', { x: 700, w: X1 - 700, color: 'var(--g-soft)' }), src: 'now on the App Store' }) },
];
activateVariant(undefined);

const renderer = await createRenderer(DIR);
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
try {
  await metered(join(DIR, 'runs.jsonl'), { lab: LAB, run_id: `${LAB}-${Date.now()}`, posts: 1, slides: frames.length, engine: 'playwright/chromium' }, async () => {
    for (const f of frames.filter(x => !only.length || only.includes(x.id))) {
      const r = await renderer.render({ id: f.id, html: page(f.html, { frame: f.frame, css: HOUSE_CSS, title: `${LAB} ${f.id}` }), frame: f.frame, ...(f.frame === 'story' ? { safe: STICKER_STORY_SAFE } : {}) });
      console.log(f.id, r.qa.errors.length ? `ERRORS ${r.qa.errors.join(' | ')}` : 'ok', (r.qa.warnings ?? []).slice(0, 3).join(' | '));
    }
  });
} finally { await renderer.close(); }

const card = (f: Frame) => `<figure class="${f.frame}"><img loading="lazy" src="${f.id}.ig.jpg" alt="${f.id}"><figcaption><b>${f.id}</b> ${h(f.note)}</figcaption></figure>`;
const pick = (pre: string) => frames.filter(f => f.id.startsWith(pre)).map(card).join('');
writeFileSync(join(DIR, 'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${LAB}: the app launch</title><style>${LAB_NAV_CSS}
body{margin:0;font:16px/1.5 Rubik,system-ui,sans-serif;background:#f4f6fa;color:#1d2433}main{max-width:1500px;margin:0 auto;padding:24px}h2{margin:36px 0 6px}p{max-width:80ch}
.row{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px}figure{margin:0;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #dde3ec}img{width:100%;display:block}figcaption{padding:10px 14px 14px;font-size:14px}</style>
<body>${labNav(LAB)}<main><h1>APP1: MySpeedPuzzling is on the App Store</h1><p>Say codes in chat, e.g. “A1 works, K4 no-go”. Nothing here is a draft or scheduled.</p>
<h2>Covers: pick one</h2><div class="row">${pick('A')}${pick('B')}${pick('C')}</div>
<h2>Launch carousel: slides 2–8 (after the cover you pick)</h2><div class="row">${pick('K')}</div>
<h2>Stories</h2><div class="row">${pick('S')}</div><h2>Later posts (covers only)</h2><div class="row">${pick('L')}</div></main></body></html>`);
console.log(`gallery: ${URL}/`);
