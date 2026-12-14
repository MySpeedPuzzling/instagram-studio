// APP1 lab: the MySpeedPuzzling app is on the App Store (owner 2026-12-14). Covers to choose from, the recommended launch
// carousel, two Stories and the covers of two later posts.
//
//   node lab/app-launch/run.ts            # renders content/labs/APP1 and its gallery
//
// Local inputs (gitignored, content/labs/APP1): cap/*.png = the App Store's English captures from the app repo's store lab
// (1320 x 2868, consenting accounts or made-up people), badge.svg = Apple's official badge, unmodified, one per layout.
// Apple's marketing guidelines: "App Store" and "iPhone" spelled so, never "iOS"; no tilted or animated badge. The phone is
// our own plain one (as in the Android testers Story), not a drawing of an Apple product.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CW, FEED, FEED_H, GROUNDS, HOUSE, HOUSE_CSS, STICKER_STORY_SAFE, W, X0, X1, activateVariant, f1, frame, groundVars, posterTopPath, seamReach, type GroundKey } from '../../src/design/house.ts';
import { escapeHtml as h, fmtInt, page } from '../../src/design/page.ts';
import { query } from '../../src/data/db.ts';
import { bodyCentre } from '../../src/pieces/fit.ts';
import { generateJigsaw } from '../../src/pieces/jigsaw.ts';
import { metered } from '../../src/render/meter.ts';
import { createRenderer, type FrameKind } from '../../src/render/render.ts';
import { ROOT } from '../../src/render/server.ts';
import { LAB_NAV_CSS, labNav } from '../../src/review/nav.ts';

const LAB = 'APP1', DIR = join(ROOT, 'content/labs', LAB), URL = `/content/labs/${LAB}`;
const RATIO = 2868 / 1320, NAVY = GROUNDS.navyDeep.bg, CORAL = GROUNDS.coral.bg, INK = '#1d2433';
mkdirSync(DIR, { recursive: true });
const loans = query('lending-now').rows[0];
const LENT = fmtInt(+loans.lent_out);

// ---------------------------------------------------------------- the phone
interface PhoneOpts { x: number; y: number; w: number; img: string; bottom: number; scroll?: number; cut?: { cols: number; rows: number; seed: number; out?: number }; float?: { dx: number; dy: number; rot: number; scale: number } }
/** A plain phone holding a real screen, cut off at `bottom` (the footer rule). With `cut`, the screen is a jigsaw; piece `out` is
 *  lifted out of its slot and drawn next to it. */
function phone(o: PhoneOpts): string {
  const b = Math.round(o.w * 0.032), sw = o.w - 2 * b, sh = sw * RATIO, r = o.w * 0.135;
  const clipH = o.bottom - o.y, img = `${URL}/cap/${o.img}.png`, s0 = o.scroll ?? 0;
  let cut = '', floating = '';
  if (o.cut) {
    const jig = generateJigsaw({ cols: o.cut.cols, rows: o.cut.rows, width: sw, height: sh, seed: o.cut.seed, tabSize: 0.24, jitter: 0.03 });
    const lines = jig.pieces.map(p => `<path d="${p.d}" fill="none" stroke="#1d2433" stroke-opacity=".3" stroke-width="2.2" stroke-linejoin="round"/>`).join('');
    const p = o.cut.out === undefined ? undefined : jig.pieces[o.cut.out];
    cut = `<svg width="${f1(sw)}" height="${f1(sh)}" viewBox="0 0 ${f1(sw)} ${f1(sh)}" style="position:absolute; left:0; top:${-s0}px">${lines}${p ? `<path d="${p.d}" fill="#273041" stroke="#ec726f" stroke-width="5" stroke-dasharray="12 9" stroke-linejoin="round"/>` : ''}</svg>`;
    if (p && o.float) {
      const cx = (p.col + 0.5) * (sw / o.cut.cols), cy = (p.row + 0.5) * (sh / o.cut.rows), F = o.float, L = (sw / o.cut.cols) * 0.56, [lx, ly] = bodyCentre(p);
      const t = `translate(${f1(cx + F.dx)} ${f1(cy + F.dy)}) rotate(${F.rot}) scale(${F.scale}) translate(${f1(-cx)} ${f1(-cy)})`;
      floating = `<svg data-qa-bleed data-qa-overlap-ok width="${W}" height="${o.bottom}" viewBox="0 0 ${W} ${o.bottom}" style="position:absolute; left:0; top:0; overflow:visible" aria-hidden="true">
        <g transform="translate(${o.x + b} ${o.y + b - s0})"><g transform="${t}"><path d="${p.d}" fill="#0c1119" opacity=".55" transform="translate(8 16)"/><path d="${p.d}" fill="${CORAL}" stroke="#1d2431" stroke-width="2.5" stroke-linejoin="round"/>
        <image href="/assets/brand/speedpuzzling-logo-outline.svg" x="${f1(lx - L / 2)}" y="${f1(ly - L / 2)}" width="${f1(L)}" height="${f1(L)}"/></g></g></svg>`;
    }
  }
  return `<div data-qa-bleed data-qa-overlap-ok aria-hidden="true" style="position:absolute; left:${o.x - 60}px; top:${o.y - 40}px; width:${o.w + 120}px; height:${clipH + 40}px; overflow:hidden">
      <div style="position:absolute; left:60px; top:40px; width:${o.w}px; height:${f1(sh + 2 * b)}px; border-radius:${f1(r)}px; background:#0f141d; box-shadow:0 0 0 3px #5a6479, 0 26px 60px -10px rgba(6,9,15,.75)"></div>
      <div style="position:absolute; left:${60 + b}px; top:${40 + b}px; width:${sw}px; height:${f1(sh)}px; border-radius:${f1(r - b)}px; overflow:hidden; background:#fff">
        <img src="${img}" alt="" style="position:absolute; left:0; top:${-s0}px; width:${sw}px; height:${f1(sh)}px; display:block">${cut}</div></div>${floating}`;
}

const p = (top: number, size: number, text: string, o: { x?: number; w?: number; color?: string; weight?: number; lh?: number; align?: string; small?: boolean } = {}) =>
  `<p class="h-abs"${o.small ? ' data-qa-small' : ''} style="left:${o.x ?? X0}px; width:${o.w ?? CW}px; top:${f1(top)}px; margin:0; font-size:${size}px; line-height:${o.lh ?? 1.2}; font-weight:${o.weight ?? 500}; color:${o.color ?? 'var(--g-ink)'}; ${o.align ? `text-align:${o.align};` : ''}">${text}</p>`;
const badge = (x: number, y: number, w: number) => `<img src="${URL}/badge.svg" alt="Download on the App Store" style="position:absolute; left:${x}px; top:${y}px; width:${w}px; height:${f1(w * 40 / 119.664)}px">`;

/** Poster cover: coloured top piece with the headline, art on the navy below. */
function poster(o: { ground?: GroundKey; lines: Array<[text: string, px: number]>; dek?: string; art: (seam: number) => string; src: string; gap?: number }) {
  const top = GROUNDS[o.ground ?? 'coral'];
  let y = 92, head = '';
  for (const [t, px] of o.lines) { head += `<p class="h-abs" style="top:${f1(y)}px; margin:0; font-size:${px}px; line-height:1; letter-spacing:-0.025em; font-weight:800; white-space:nowrap; color:${top.ink}">${t}</p>`; y += px * 1.04; }
  if (o.dek) { y += 18; head += `<p class="h-abs" style="top:${f1(y)}px; margin:0; font-size:40px; line-height:1.25; font-weight:500; color:${top.ink}">${o.dek}</p>`; y += 50; }
  const seam = Math.ceil(y + (o.gap ?? 56) + seamReach().up);
  const under = `<svg class="h-poster-top" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true"><path d="${posterTopPath(seam)}" fill="${top.bg}"/></svg><div style="${groundVars(top)}" data-qa-bg="${top.bg}">${head}</div>`;
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', body: o.art(seam), src: o.src, under, noRule: true, headGround: top.key });
}
/** Navy slide: one question as the title, the phone on the left (same place on every slide), a few words on the right. */
function screen(o: { title: string; size?: number; img: string; scroll?: number; right: string; src: string }) {
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: o.src, body: `<h1 class="h-title" style="top:96px; font-size:${o.size ?? 84}px; line-height:1.03; letter-spacing:-0.02em; font-weight:800">${o.title}</h1>
    ${phone({ x: X0, y: 320, w: 470, img: o.img, bottom: FEED.footRule, scroll: o.scroll })}${o.right}` });
}
const RX = 610, RW = X1 - RX;

// ---------------------------------------------------------------- frames
interface Frame { id: string; html: string; frame: FrameKind; note: string; css?: string }
activateVariant(HOUSE);
const SRC = 'now on the App Store';

const coverArt = (img: string, out: number) => (seam: number) => {
  const y = seam + 74;
  return phone({ x: X0 + 30, y, w: 520, img, bottom: FEED.footRule, cut: { cols: 4, rows: 9, seed: 21, out }, float: { dx: 372, dy: -20, rot: 9, scale: 2.35 } });
};

const icons: Record<string, string> = {
  add: '<path d="M12 5v14M5 12h14"/>',
  watch: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 2.8h5M12 2.8v3M18 6.6l1.4 1.4"/>',
  scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V8M20 16v2.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V16M8 8.500v7M11 8.500v7M13.500 8.500v7M16.200 8.500v7"/>',
  search: '<circle cx="10.5" cy="10.500" r="6"/><path d="m15 15 5 5"/>',
};

function quickSlide() {
  const rows: Array<[string, string, string]> = [['add', 'Add time', 'Finished? Type it in, done.'], ['watch', 'Stopwatch', 'Start it before the box is open.'], ['scan', 'Scan', 'Point the camera at the barcode.'], ['search', 'Search', 'Any puzzle, any brand.']];
  const top = 372, s = 168;
  const jig = generateJigsaw({ cols: 1, rows: 4, width: s, height: s * 4, x: X0, y: top, seed: 31, tabSize: 0.24 });
  const col = ['#ec726f', '#69b3fe', '#ffb0ab', '#97a5f9'];
  const bite = (i: number) => (i === 0 ? 0 : Math.max(0, Math.max(...jig.pieces[i - 1].outline.map(([, y]) => y)) - (top + i * s)));
  const art = jig.pieces.map((pc, i) => `<path d="${pc.d}" fill="${col[i]}" stroke="${NAVY}" stroke-width="4"/>`).join('')
    + rows.map(([k], i) => `<g transform="translate(${X0 + s / 2 - 38} ${f1(top + i * s + s / 2 - 38 + bite(i) * 0.35)}) scale(3.17)" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</g>`).join('');
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: SRC, body: `<h1 class="h-title" style="top:96px; font-size:84px; line-height:1.03; letter-spacing:-0.02em; font-weight:800">Hold the icon.<br>Start the clock.</h1>
    ${p(288, 36, 'Press and hold the app icon for four shortcuts:', { color: 'var(--g-soft)' })}
    <svg style="position:absolute; left:0; top:0" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true">${art}</svg>
    ${rows.map(([, t, d], i) => p(top + i * s + 34, 52, t, { x: X0 + s + 56, w: X1 - X0 - s - 56, weight: 800, lh: 1.05 }) + p(top + i * s + 96, 36, d, { x: X0 + s + 56, w: X1 - X0 - s - 56, color: 'var(--g-soft)' })).join('')}
    ${p(top + 4 * s + 34, 36, 'Plus a home screen widget and notifications.', { weight: 700 })}` });
}

/** Version 1.0: a 5 x 3 jigsaw, one piece sits crooked. */
function crooked(x: number, y: number, cell: number, cols: number, rows: number, odd: number) {
  const jig = generateJigsaw({ cols, rows, width: cols * cell, height: rows * cell, seed: 12, tabSize: 0.24, jitter: 0.03 });
  const C = ['#69b3fe', '#97a5f9', '#ffb0ab', '#69b3fe', '#97a5f9', '#ffb0ab', '#69b3fe', '#97a5f9', '#ffb0ab', '#97a5f9', '#ffb0ab', '#69b3fe', '#97a5f9', '#ffb0ab', '#69b3fe'];
  const o = jig.pieces[odd], cx = (o.col + 0.5) * cell, cy = (o.row + 0.5) * cell, [lx, ly] = bodyCentre(o);
  return `<svg width="${W}" height="${rows * cell + y + 80}" style="position:absolute; left:0; top:0; overflow:visible" aria-hidden="true"><g transform="translate(${x} ${y})">
    ${jig.pieces.map((q, i) => `<path d="${q.d}" fill="${i === odd ? '#273041' : C[i % C.length]}" stroke="#1d2431" stroke-width="5" stroke-linejoin="round"/>`).join('')}
    <g transform="translate(10 -16) rotate(13 ${f1(cx)} ${f1(cy)})"><path d="${o.d}" fill="#0c1119" opacity=".5" transform="translate(8 14)"/><path d="${o.d}" fill="#ec726f" stroke="#1d2431" stroke-width="5" stroke-linejoin="round"/>
      <text x="${f1(lx)}" y="${f1(ly + 15)}" text-anchor="middle" style="font-size:42px; font-weight:800; fill:${INK}">1.0</text></g></g></svg>`;
}

const frames: Frame[] = [
  { id: 'A1', frame: 'feed', note: 'Cover A (recommended): the phone from the Android testers Story comes back, now with the real app on it and one last piece to go in.',
    html: poster({ lines: [['Puzzlers,', 104], ['we have an app.', 118]], dek: 'MySpeedPuzzling is on the App Store.', art: s => coverArt('activity', 10)(s), src: 'iPhone now, Android next' }) },
  { id: 'A2', frame: 'feed', note: 'Cover A, other words: for everyone who asked.',
    html: poster({ lines: [['Is there an app?', 112], ['Now there is.', 112]], dek: 'MySpeedPuzzling is on the App Store.', art: s => coverArt('picker', 10)(s), src: 'iPhone now, Android next' }) },
  { id: 'B1', frame: 'feed', note: 'Cover B: pays off the Advent Reel (“Knock knock… the biggest ones are still coming”). Works best as a Story.',
    html: poster({ lines: [['Knock knock.', 134]], gap: 70, art: s => p(s + 110, 60, 'Who’s there?', { align: 'right', color: 'var(--g-soft)', weight: 600 }) + p(s + 200, 120, 'App.', { weight: 800, lh: 1 }) + p(s + 350, 60, 'App who?', { align: 'right', color: 'var(--g-soft)', weight: 600 }) + p(s + 450, 164, '<span style="white-space:nowrap">App Store.</span>', { weight: 800, lh: 1, color: 'var(--c-hot)' }), src: 'now on iPhone' }) },
  { id: 'C1', frame: 'feed', note: 'Cover C: leads with the puzzler’s own questions (the App Store listing’s angle). Best for people who don’t know MSP yet.',
    html: poster({ lines: [['Who still has', 116], ['my puzzle?', 116]], dek: 'The app knows. It’s on the App Store now.', art: s => phone({ x: X0 + 30, y: s + 74, w: 520, img: 'lent', bottom: FEED.footRule }) + p(s + 250, 56, 'Lent to<br>Grandma.', { x: 700, w: X1 - 700, weight: 800, lh: 1.05, color: 'var(--c-hot)' }) + p(s + 400, 36, 'Since when, and which one. It’s all written down.', { x: 700, w: X1 - 700, color: 'var(--g-soft)' }), src: 'iPhone now, Android next' }) },
  { id: 'K2', frame: 'feed', note: 'Slide 2: nothing to set up again.',
    html: screen({ title: 'Same account.<br>Same puzzles.', img: 'year', src: SRC, right: p(430, 46, 'Sign in and it’s all there: your times, photos, charts and people.', { x: RX, w: RW, weight: 700 }) + p(760, 38, 'New here? Look around first, no account needed.', { x: RX, w: RW, color: 'var(--g-soft)' }) }) },
  { id: 'K3', frame: 'feed', note: 'Slide 3: the picker (works without a membership).',
    html: screen({ title: 'What should I<br>solve next?', img: 'picker', src: SRC, right: p(430, 46, 'Tell it your mood and it picks one puzzle from your shelf.', { x: RX, w: RW, weight: 700 }) + p(720, 46, 'Then blame the app.', { x: RX, w: RW, weight: 800, color: 'var(--c-hot)' }) }) },
  { id: 'K4', frame: 'feed', note: 'Slide 4: predicted time (members).',
    html: screen({ title: 'Will I finish<br>it tonight?', img: 'prediction', src: SRC, right: p(430, 46, 'Your own predicted time, before you open the box.', { x: RX, w: RW, weight: 700 }) + p(700, 46, '“Just one more piece” not included.', { x: RX, w: RW, weight: 800, color: 'var(--c-hot)' }) + p(1120, 30, 'A membership feature', { x: RX, w: RW, color: 'var(--g-soft)' }) }) },
  { id: 'K5', frame: 'feed', note: `Slide 5: lending (members), with the number of puzzles on loan right now (${LENT}, queried for this lab; re-queried on the day).`,
    html: screen({ title: 'Who has<br>that puzzle?', img: 'lent', src: `Data: myspeedpuzzling.com · ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`, right: p(410, 130, LENT, { x: RX, w: RW, weight: 800, lh: 1, color: 'var(--c-hot)' }) + p(548, 44, 'puzzles are out on loan on MSP right now.', { x: RX, w: RW, weight: 700 }) + p(780, 44, 'Grandma, we know it’s you.', { x: RX, w: RW, weight: 800 }) + p(1120, 30, 'A membership feature', { x: RX, w: RW, color: 'var(--g-soft)' }) }) },
  { id: 'K6', frame: 'feed', note: 'Slide 6: what the website can’t do.', html: quickSlide() },
  { id: 'K7', frame: 'feed', note: 'Slide 7: version 1.0, said out loud. Sets expectations and asks for feedback.',
    html: frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: 'version 1.0', body: `<h1 class="h-title" style="top:96px; font-size:96px; line-height:1.02; letter-spacing:-0.02em; font-weight:800">It’s version 1.0.<br>Be gentle.</h1>${crooked(X0 + 2, 335, 178, 5, 3, 7)}
      ${p(905, 46, 'We tested it a lot. A piece or two may still sit crooked.', { weight: 700 })}${p(1035, 38, 'Found one? In the app: menu → Send feedback, or message us here. We read everything.', { color: 'var(--g-soft)' })}` }) },
  { id: 'K8', frame: 'feed', note: 'Slide 8: where to get it, Android, and who to send it to.',
    html: frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: 'link in bio', body: `<h1 class="h-title" style="top:96px; font-size:96px; line-height:1.02; letter-spacing:-0.02em; font-weight:800">Get it today</h1>
      <img src="${URL}/icon.png" alt="" style="position:absolute; left:${X0}px; top:250px; width:210px; height:210px; border-radius:47px">
      ${p(268, 52, 'iPhone', { x: 340, w: 650, weight: 800, lh: 1.05 })}${badge(340, 350, 330)}
      ${p(530, 52, 'Android', { weight: 800, lh: 1.05 })}${p(598, 42, 'It’s with Google for review. We’ll post the day it’s out, and the website works on your phone meanwhile.', { color: 'var(--g-soft)' })}
      <div class="h-abs" data-qa-bg="${CORAL}" style="top:830px; background:${CORAL}; border-radius:14px; padding:36px 40px 40px; box-sizing:border-box"><p style="margin:0; font-size:60px; font-weight:800; line-height:1.08; color:${INK}">Send this to whoever still has your puzzle.</p><p style="margin:16px 0 0; font-size:38px; font-weight:500; line-height:1.2; color:${INK}">They’ll know why.</p></div>` }) },
  { id: 'S1', frame: 'story', note: 'Story 1, launch day: link sticker goes into the empty band under the badge.',
    html: frame({ ground: 'navyDeep', kind: 'story', kicker: '', device: 'piece', src: 'Android is next', body: `<h1 class="h-title" style="top:216px; font-size:118px; line-height:1; letter-spacing:-0.025em; font-weight:800">Puzzlers,<br><span style="color:var(--c-hot)">we have an app.</span></h1>
      ${phone({ x: 290, y: 510, w: 500, img: 'activity', bottom: 1290, cut: { cols: 4, rows: 9, seed: 21, out: 10 }, float: { dx: 250, dy: -30, rot: 9, scale: 1.9 } })}
      <div class="h-rule" style="top:1290px"></div>${badge(375, 1330, 330)}` }) },
  { id: 'S2', frame: 'story', note: 'Story 2, the day after: the one-reply ask (our best Story so far used the same pattern: 36 replies).',
    html: frame({ ground: 'navyDeep', kind: 'story', kicker: '', device: 'piece', src: 'version 1.0, with love', body: `<h1 class="h-title" style="top:222px; font-size:108px; line-height:1.02; letter-spacing:-0.02em; font-weight:800; white-space:nowrap">Got the app?<br><span style="color:var(--c-hot)">What’s crooked?</span></h1>
      ${p(480, 44, 'It’s our very first version. Tell us what feels odd, slow or missing.', { color: 'var(--g-soft)' })}${crooked(X0 + 2, 690, 180, 5, 3, 7)}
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
      const r = await renderer.render({ id: f.id, html: page(f.html, { frame: f.frame, css: HOUSE_CSS, title: `${LAB} ${f.id}` } as never), frame: f.frame, ...(f.frame === 'story' ? { safe: STICKER_STORY_SAFE } : {}) });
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
