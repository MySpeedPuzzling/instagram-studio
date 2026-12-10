// Reel "Knock knock" (owner 2026-12-10: a funny Christmas greeting; it finally feels like Advent for the developer,
// because a big feature shipped every day: "knock knock, who's there? <the developer> with new features every day"). The copy,
// names included, comes from the lab's gitignored copy.json (this repo is public); the features from the app's main
// commits (app-news agent): released features of 1–10 Dec (door 2 = result photos of 7 Dec, the owner's pick:
// on 2 Dec only a small change went live).
//   0.0–2.8   splash, complete from frame 0: logo, myspeedpuzzling.com, "Knock knock." over the closed 24-door jigsaw
//             Advent calendar; door 1 knocks ("knock knock" tag) → the splash leaves, the line moves up
//   r1        "Who's there?" → door 1 opens, its card ("Door 1 · new feature") pops out → "<name>, our developer!"
//   r2        door 2 knocks ("Who's there?" stays) → "<name>, again." + card 2
//   fast      doors 3–10 knock and open, faster and faster (each card ≥ 0.6 s): "Still <name>!"
//   total     "10 days." / "10 new features." over the opened calendar
//   next      plot twist (owner 2026-12-10): doors 11–24 get dashed coral outlines and all knock together, three
//             times, louder each time: "Plot twist:" / "the biggest ones" / "are still coming." (music dips)
//   greet     (key cue = the music drop) the calendar lifts away, the paper-cut tree (peeking in at the bottom since
//             frame 0) rises: the greeting + the P.S.
// Text only in the Reel safe area (x 60–960, y 220–1250); art may run to ~y 1500.
import { GROUNDS, W, X0, f1, frame, type Variant } from '../design/house.ts';
import { escapeHtml as h } from '../design/page.ts';
import { generateJigsaw } from '../pieces/jigsaw.ts';
import { FRAMES } from '../render/render.ts';
import { composition } from './kit.ts';
import { LOGO_CSS, logoExit } from './logo.ts';
import type { Motion } from './render.ts';

export interface AdventReelCopy {
  knock: string; who: string;
  /** Answers: round 1, round 2, the fast run. */
  answers: [string, string, string];
  /** One short label per door, door 1 first (10 doors). */
  features: string[];
  total: [string, string];
  /** The plot twist, three lines (the last in coral). */
  next: [string, string, string];
  /** Greeting lines (first in coral) and the P.S. */
  greet: string[];
  ps: [string, string];
  tree: { src: string; pos?: string };
}

const SAFE = FRAMES.reel.safe;
const RW = SAFE.x1 - X0, CX = X0 + RW / 2;
/** The calendar: 6 × 4 square doors under the text. */
const GRID = { w: 798, h: 532, y: 740 };
const GX = CX - GRID.w / 2;
const PW = GRID.w / 6, PH = GRID.h / 4;
/** Where a feature card sits: over the middle of the calendar. */
const CARD = { cy: GRID.y + GRID.h / 2 + 10 };
const LINE = [330, 440, 556];

export function times(nFeat: number) {
  // owner rules: joke beats ~3.5–4 s, text-heavy ≥ 4 s, the end card ~4.5 s; slower rather than faster
  const splashOut = 2.8;
  const r1 = { who: 3.4, open: 4.6, ans: 4.8 };
  const r2 = { knock: 8.6, who: 9.4, open: 9.8, ans: 10.0 };
  const fast0 = 13.0;
  // doors 3..n: each step a bit quicker (the joke is the pace), never under 0.6 s so a card can still be read
  const steps = Array.from({ length: nFeat - 2 }, (_, i) => Math.max(0.6, 0.95 - i * 0.05));
  const fastAt = steps.reduce<number[]>((a, s, i) => (a.push(i ? a[i - 1] + steps[i - 1] : fast0), a), []);
  const fastEnd = fastAt[fastAt.length - 1] + 1.3;
  const total = fastEnd + 0.2;
  const next = total + 3.4;
  const greet = next + 4.6;
  const ps = greet + 2.6;
  return { splashOut, r1, r2, fast0, fastAt, total, next, greet, ps, outro: greet + 4.8, end: greet + 6.4 };
}

function calendar(c: { closed: string; rule: string; num: string; hot: string }) {
  const jig = generateJigsaw({ cols: 6, rows: 4, width: GRID.w, height: GRID.h, seed: 31, tabSize: 0.2, jitter: 0.03 });
  const fs = Math.round(PW * 0.34);
  // pieces first, then every number on a layer above them: a neighbour's tab or dashed outline never cuts a number
  // (#d<n> = the piece, #n<n> = its number; a knock or an opening moves both)
  const pieces = jig.pieces.sort((a, b) => a.row - b.row || a.col - b.col);
  const at = (p: typeof pieces[number]) => ({ d: p.row * 6 + p.col + 1, cx: p.col * PW + PW / 2, cy: p.row * PH + PH / 2 });
  const origin = (cx: number, cy: number) => `transform-origin:${f1(cx)}px ${f1(cy)}px; transform-box:view-box`;
  const doors = pieces.map(p => {
    const { d, cx, cy } = at(p);
    return `<g id="d${d}" style="${origin(cx, cy)}"><path d="${p.d}" fill="${c.closed}" stroke="${c.rule}" stroke-width="2.5"/>
      <path class="ra-wip" d="${p.d}" fill="none" stroke="${c.hot}" stroke-width="6" stroke-dasharray="16 12" style="opacity:0"/></g>`;
  }).join('');
  const nums = pieces.map(p => {
    const { d, cx, cy } = at(p);
    return `<g id="n${d}" style="${origin(cx, cy)}"><text x="${f1(cx)}" y="${f1(cy + fs * 0.36)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${c.num}">${d}</text></g>`;
  }).join('');
  return `<svg id="cal" width="${GRID.w}" height="${GRID.h}" viewBox="0 0 ${GRID.w} ${GRID.h}" style="position:absolute; left:${GX}px; top:${GRID.y}px; overflow:visible" aria-hidden="true">${doors}${nums}</svg>`;
}
/** A door's centre on the canvas. */
const doorAt = (d: number) => ({ x: GX + ((d - 1) % 6) * PW + PW / 2, y: GRID.y + Math.floor((d - 1) / 6) * PH + PH / 2 });

export function reelAdventMotion(v: Variant, c: AdventReelCopy): Motion {
  const key = 'reel-advent';
  const n = c.features.length;
  if (n !== 10) throw new Error('the Reel is timed for 10 doors');
  const T = times(n), DURATION = T.end;
  const navy = GROUNDS.navy;
  const col = { closed: navy.band, rule: navy.rule, num: navy.soft, hot: navy.device, done: navy.hotText, bg: navy.bg };
  const logo = logoExit({ cx: CX, cy: 380, width: 200 });

  const cards = c.features.map((f, i) => `<div class="ra-cw" id="c${i + 1}"><div class="ra-card" data-qa-overlap-ok data-qa-bg="${navy.device}"><span>Door ${i + 1} · new feature</span><b>${h(f)}</b></div></div>`).join('');
  // the tag sits just above the calendar, over the knocking door's column (never over other doors' numbers)
  const tag = (id: string, d: number) => { const p = doorAt(d); return `<p class="ra-tag" id="${id}" data-qa-overlap-ok data-qa-bg="${navy.bg}" style="left:${f1(Math.min(Math.max(p.x - 170, X0), SAFE.x1 - 400))}px; top:${f1(GRID.y - 96)}px">knock knock</p>`; };
  const body = `
  <div class="ra-tree" id="tree"><img src="${c.tree.src}" alt="" style="object-position:${c.tree.pos ?? '50% 50%'}"></div>
  <div id="cal-wrap">${calendar(col)}</div>
  <div id="cards">${cards}</div>
  <div id="slogo">${logo.html}</div>
  <p class="ra-site" id="site" style="top:494px">myspeedpuzzling.com</p>
  <p class="ra-line" id="k1" style="top:552px">${h(c.knock)}</p>
  <div id="tags">${tag('tg1', 1)}${tag('tg2', 2)}</div>
  <p class="ra-tag" id="tgT" data-qa-overlap-ok data-qa-bg="${navy.bg}" style="left:${CX}px; top:${GRID.y - 40}px; z-index:4">knock knock</p>
  <p class="ra-line soft" id="who" style="top:${LINE[1]}px">${h(c.who)}</p>
  ${c.answers.map((a, i) => `<p class="ra-line hot" id="a${i + 1}" style="top:${LINE[2]}px">${h(a)}</p>`).join('')}
  <p class="ra-line" id="tot1" style="top:${LINE[0] + 40}px">${h(c.total[0])}</p>
  <p class="ra-line hot" id="tot2" style="top:${LINE[1] + 40}px">${h(c.total[1])}</p>
  <p class="ra-line" id="nx1" style="top:${LINE[0]}px">${h(c.next[0])}</p>
  <p class="ra-line" id="nx2" style="top:${LINE[1]}px">${h(c.next[1])}</p>
  <p class="ra-line hot" id="nx3" style="top:${LINE[2]}px">${h(c.next[2])}</p>
  <div id="greet">
    ${c.greet.map((g, i) => `<p class="ra-g${i === 0 ? ' hot' : ''}" style="top:${300 + i * 100}px">${h(g)}</p>`).join('')}
    <p class="ra-ps" id="ps1" style="top:${300 + c.greet.length * 100 + 60}px">${h(c.ps[0])}</p>
    <p class="ra-ps hot" id="ps2" style="top:${300 + c.greet.length * 100 + 136}px">${h(c.ps[1])}</p>
  </div>`;

  const css = LOGO_CSS + `
.hf > .h-head, .hf > .h-src { visibility: hidden; opacity: 0; }
.ra-tree { position: absolute; left: 0; top: 640px; width: ${W}px; height: 1000px; overflow: hidden;
  -webkit-mask-image: linear-gradient(transparent 0, #000 34%, #000 80%, transparent 100%); mask-image: linear-gradient(transparent 0, #000 34%, #000 80%, transparent 100%); }
.ra-tree img { position: absolute; inset: -30px; width: calc(100% + 60px); height: calc(100% + 60px); object-fit: cover; }
#cal-wrap, #cards, #greet, #tags { position: absolute; inset: 0; }
#cards { z-index: 3; }
.ra-cw { position: absolute; left: ${CX}px; top: ${CARD.cy}px; width: 0; height: 0; visibility: hidden; }
.ra-card { position: absolute; left: 0; top: 0; width: ${GRID.w + 40}px; height: ${Math.round(PH * 2 + 24)}px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; transform: translate(-50%, -50%); padding: 0 40px; border-radius: 30px; background: ${navy.device};
  box-shadow: 0 26px 50px -16px rgba(8, 12, 20, 0.75); text-align: center; white-space: nowrap; }
.ra-card span { display: block; font-size: 38px; font-weight: 700; letter-spacing: 0.04em; color: #1d2433; opacity: 0.8; }
.ra-card b { display: block; margin-top: 4px; font-size: 76px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.05; color: #1d2433; }
.ra-site { position: absolute; left: ${X0}px; width: ${RW}px; margin: 0; text-align: center; font-size: 32px; font-weight: 700; color: var(--g-ink); }
.ra-line { position: absolute; left: ${X0}px; width: ${RW}px; margin: 0; text-align: center; font-size: 88px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: var(--g-ink); white-space: nowrap; }
.ra-line.soft { color: var(--g-soft); font-weight: 600; }
.ra-line.hot, .ra-g.hot, .ra-ps.hot { color: var(--g-hot); }
#who, #a1, #a2, #a3, #tot1, #tot2, #nx1, #nx2, #nx3, #greet > * { opacity: 0; }
.ra-tag { position: absolute; margin: 0; padding: 4px 22px 8px; border-radius: 30px; background: ${navy.bg}; font-size: 58px; font-weight: 800; font-style: italic; color: ${navy.hotText}; transform: rotate(-5deg); white-space: nowrap; opacity: 0; }
#tags { z-index: 4; }
.ra-g { position: absolute; left: ${X0}px; width: ${RW}px; margin: 0; text-align: center; font-size: 88px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: var(--g-ink); white-space: nowrap; }
.ra-ps { position: absolute; left: ${X0}px; width: ${RW}px; margin: 0; text-align: center; font-size: 60px; letter-spacing: -0.01em; font-weight: 700; color: var(--g-ink); white-space: nowrap; transform-origin: 50% 50%; }
`;

  const frameHtml = frame({ ground: 'navy', kind: 'story', kicker: 'Advent', device: v.device, src: '', rows: { headTop: 296 }, masthead: true, body });

  const doors = c.features.map((_, i) => ({ d: i + 1, ...doorAt(i + 1) }));
  const script = `
const D = DATA, T = D.T, END = ${DURATION};
const show = (sel, at, dur) => tl.to(sel, { autoAlpha: 1, duration: dur ?? 0.3 }, at);
const hide = (sel, at, dur) => tl.to(sel, { autoAlpha: 0, duration: dur ?? 0.22 }, at);
// a knock: the door jolts twice (with a "knock knock" tag when given), sound cue "knock" unless silent
const knock = (d, at, tg, big, silent) => {
  const a = big ? 12 : 8;
  tl.to(['#d' + d, '#n' + d], { keyframes: [{ x: a, scale: 1.08, duration: 0.07 }, { x: 0, scale: 1, duration: 0.11 }, { x: -a, scale: 1.08, duration: 0.07 }, { x: 0, scale: 1, duration: 0.12 }] }, at);
  if (!silent) cue('knock', at);
  if (tg) { tl.fromTo(tg, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.18, ease: 'back.out(2)', immediateRender: false }, at); tl.to(tg, { opacity: 0, duration: 0.2 }, at + 1.0); }
};
// a door opens: it pops coral, its card flies out of it to the middle; dur = how long the card stays
const open = (d, at, stay) => {
  const p = D.doors[d - 1];
  tl.fromTo(['#d' + d, '#n' + d], { scale: 1 }, { keyframes: [{ scale: 1.25, duration: 0.12, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'back.out(3)' }] }, at);
  tl.to('#d' + d + ' path:first-child', { attr: { fill: D.c.hot, stroke: D.c.bg }, duration: 0.1 }, at);
  tl.to('#n' + d + ' text', { attr: { fill: D.c.bg }, duration: 0.1 }, at);
  tl.set('#c' + d, { visibility: 'visible' }, at + 0.05);
  tl.fromTo('#c' + d, { x: p.x - D.cx, y: p.y - D.cy, scale: 0.15, rotation: -6, opacity: 1 }, { x: 0, y: 0, scale: 1, rotation: 0, duration: stay < 0.8 ? 0.24 : 0.42, ease: 'back.out(1.6)', immediateRender: false }, at + 0.05);
  cue('pop', at + 0.12, { sel: '#c' + d });
  // the card leaves (it fades into the next one, or shrinks back at the end of a round); the door settles to light coral
  tl.to('#c' + d, { autoAlpha: 0, scale: 0.9, duration: 0.16 }, at + stay);
  tl.to('#d' + d + ' path:first-child', { attr: { fill: D.c.done }, duration: 0.2 }, at + stay);
};

// the tree peeks in at the bottom from frame 0 (decoration: Instagram's UI may cover it), rises for the greeting
tl.set('#tree', { y: 600 }, 0);

// ---- splash (frame 0 complete): door 1 knocks under "Knock knock."; then the logo and the site leave, the line moves up
knock(1, 1.0, '#tg1', true); knock(1, 1.7, null, true);
${logo.out(T.splashOut)}
hide('#site', T.splashOut + 0.05);
tl.to('#k1', { y: ${LINE[0] - 552}, duration: 0.45, ease: 'power3.inOut' }, T.splashOut + 0.15);
cue('move', T.splashOut + 0.15, { dur: 0.45, sel: '#k1' });

// ---- round 1
riseIn('#who', T.r1.who, { dur: 0.35 });
open(1, T.r1.open, T.r2.knock - 0.3 - T.r1.open);
riseIn('#a1', T.r1.ans, { dur: 0.35 });
cue('punch', T.r1.ans);
hide('#a1', T.r2.knock - 0.35);

// ---- round 2
flash('#k1', T.r2.knock - 0.1);
knock(2, T.r2.knock, '#tg2', true); knock(2, T.r2.knock + 0.6, null, true);
flash('#who', T.r2.who);
open(2, T.r2.open, T.fast0 - 0.3 - T.r2.open);
riseIn('#a2', T.r2.ans, { dur: 0.35 });
cue('punch', T.r2.ans, { i: 1 });
hide('#a2', T.fast0 - 0.35);

// ---- the fast run: doors 3..n, quicker each time; the third answer stays
riseIn('#a3', T.fast0 + 0.3, { dur: 0.3 });
T.fastAt.forEach((t, i) => {
  const d = i + 3, stay = (T.fastAt[i + 1] ?? (t + 1.3)) - t - 0.02;
  knock(d, t, null, false);
  open(d, t + 0.22, stay - 0.22);
});
hide(['#k1', '#who', '#a3'], T.total - 0.3);

// ---- the total over the opened calendar
riseIn('#tot1', T.total, { dur: 0.35 });
riseIn('#tot2', T.total + 0.45, { dur: 0.35 });
cue('punch-main', T.total + 0.45);
hide(['#tot1', '#tot2'], T.next - 0.3);

// ---- plot twist: the closed doors 11–24 light up (dashed coral) and all knock at once, three times, louder each time
const rest = Array.from({ length: 14 }, (_, i) => 'd' + (i + 11));
riseIn('#nx1', T.next + 0.1, { dur: 0.35 });
cue('dip', T.next + 0.1, { db: 8 });
tl.to(rest.map(d => '#' + d + ' .ra-wip'), { opacity: 1, duration: 0.25 }, T.next + 0.1);
// the 14 doors shake as one block (their dashed outlines stay on each other), harder each time; the centred
// "knock knock" tag pops with every knock, bigger each time, so the knocks read with the sound off too
const block = rest.flatMap(d => ['#' + d, '#n' + d.slice(1)]);
tl.set('#tgT', { xPercent: -50, yPercent: -50, rotation: -5 }, 0);
[0.8, 1.6, 2.4].forEach((dt, k) => {
  const at = T.next + dt, a = 6 + k * 4, s = 1 + k * 0.15;
  tl.to(block, { keyframes: [{ x: a, duration: 0.07 }, { x: 0, duration: 0.11 }, { x: -a, duration: 0.07 }, { x: 0, duration: 0.12 }] }, at);
  cue('knock', at);
  tl.fromTo('#tgT', { opacity: 0, scale: s * 0.7 }, { opacity: 1, scale: s, duration: 0.18, ease: 'back.out(2)', immediateRender: false }, at);
  tl.to('#tgT', { opacity: 0, duration: 0.15 }, at + 0.62);
});
riseIn('#nx2', T.next + 1.2, { dur: 0.35 });
riseIn('#nx3', T.next + 2.0, { dur: 0.35 });
cue('punch-main', T.next + 2.0);

// ---- the greeting: the calendar lifts away, the tree rises (key = the music drop)
cue('key', T.greet);
tl.to(['#nx1', '#nx2', '#nx3', '#cal-wrap'], { y: -80, autoAlpha: 0, duration: 0.35, ease: 'power2.in', stagger: 0.05 }, T.greet - 0.35);
tl.fromTo('#tree', { y: 600 }, { y: 230, duration: 1.0, ease: 'power3.inOut', immediateRender: false }, T.greet - 0.1);
riseIn('#greet .ra-g', T.greet + 0.15, { stagger: 0.25, dur: 0.4 });
riseIn('#ps1', T.ps, { dur: 0.4 });
riseIn('#ps2', T.ps + 0.9, { dur: 0.4 });
cue('punch', T.ps + 0.9, { i: 2 });
cue('outro', T.outro);
tl.set({}, {}, END);
`;
  return {
    key, duration: DURATION, coverAt: 0.05, safe: SAFE,
    qaAt: [0.05, 1.1, T.r1.ans + 1.0, T.r2.ans + 1.0, T.fastAt[2] + 0.4, T.total + 1.2, T.next + 2.8, T.greet + 1.4, T.ps + 1.6, DURATION - 0.1],
    html: composition({ key, title: 'Reel Knock knock (Advent: a feature behind every door)', duration: DURATION, frameHtml, css,
      data: { T, doors, cx: CX, cy: CARD.cy, c: col }, script }),
  };
}
