// Animated Story "the developer's Advent calendar" (owner 2026-12-10: a funny Christmas greeting; it finally feels
// like Advent for the developer, because a big feature shipped every day). The copy, names included, comes from the
// lab's gitignored copy.json (this repo is public), the features from the app's main commits (app-news agent).
//   0.0–2.6   frame 0 = the preview: "Normal Advent calendar:" / "a chocolate behind every door." over the closed
//             24-door jigsaw calendar, light snow
//   2.6       the title swaps to the developer's calendar: "a new feature behind every door."
//   3.5–9.1   doors 1–10 open one by one (coral = just opened, then light coral); each one's feature rises into
//             the two-column list under the calendar; door 10 = today stays coral
//   10.0      door 11 gets a dashed coral outline and wobbles three times: "still building it…"
//   to 13.2   hold (reading time for the list)
//   13.2      (key cue = the music drop) everything lifts away, the paper-cut tree rises: the greeting + the P.S.
//   to 18.8   hold
// Text only inside the Story safe area (x 65–1015, y 190–1720).
import { GROUNDS, W, X0, f1, frame, type Variant } from '../design/house.ts';
import { escapeHtml as h } from '../design/page.ts';
import { generateJigsaw } from '../pieces/jigsaw.ts';
import { composition } from './kit.ts';
import type { Motion } from './render.ts';

export interface AdventStoryCopy {
  /** Frame 0: the normal calendar. */
  normal: [string, string];
  /** After the swap: [owner part in coral, rest of the line] and the sub line. */
  dev: [string, string, string];
  /** Doors 1..n, one short label each (n ≤ 10 fits the two columns). */
  features: string[];
  /** The next door's line ("still building it…"). */
  next: string;
  /** Greeting lines: first in coral, then the rest; the P.S. smaller under them. */
  greet: string[];
  ps: string;
  tree: { src: string; pos?: string };
}

export const DURATION = 18.8;
const STEP = 0.62;
export const T = { swap: 2.6, door0: 3.5, step: STEP, next: 3.5 + 10 * STEP + 0.3, greet: 13.2, ps: 14.8, outro: 17.4 };

const CW = W - 2 * X0;
/** The calendar: 6 × 4 square doors. */
const GRID = { x: 120, y: 610, w: 840, h: 560 };
/** The feature list: two columns of five under the calendar. */
const LIST = { top: 1230, row: 64, xs: [X0 + 10, W / 2 + 20] };
const NEXT_Y = 1582;

/** Snow: fixed pseudo-random flakes, kept off the text while it is on screen (a flake by a line reads as a bullet). */
type Band = { y0: number; y1: number; x0: number; x1: number };
const URL_BAND: Band = { y0: 290, y1: 370, x0: 60, x1: 520 };
const bandsAt = (t: number): Band[] => [URL_BAND, ...bandsText(t)];
const bandsText = (t: number): Band[] => t < T.greet
  ? [{ y0: 400, y1: 580, x0: 60, x1: 1020 }, ...(t > T.door0 ? [{ y0: LIST.top - 20, y1: NEXT_Y + 70, x0: 60, x1: 1020 }] : [])]
  : [{ y0: 430, y1: 900, x0: 60, x1: 1020 }];
const SNOW = Array.from({ length: 120 }, (_, i) => ({ x: (i * 397) % W, y: (i * 613) % 1920, r: 4 + (i * 7) % 6, drift: 300 + (i * 53) % 260, o: 0.45 + ((i * 11) % 5) / 10, side: i % 2 ? 1 : -1 }))
  .filter(f => Array.from({ length: Math.ceil(DURATION * 2) + 1 }, (_, k) => k / 2).every(t => {
    const x = f.x + f.side * 28 * t / DURATION, y = f.y + f.drift * t / DURATION;
    return !bandsAt(t).some(b => x > b.x0 - 24 && x < b.x1 + 24 && y > b.y0 - 24 && y < b.y1 + 24);
  })).slice(0, 36);

/** Door colours as real hex values: GSAP can't tween from a CSS variable (the doors flashed black on the way). */
interface DoorColours { closed: string; rule: string; num: string; hot: string; done: string; bg: string }

function calendar(c: DoorColours, next: number) {
  const jig = generateJigsaw({ cols: 6, rows: 4, width: GRID.w, height: GRID.h, seed: 31, tabSize: 0.2, jitter: 0.03 });
  const pw = GRID.w / 6, ph = GRID.h / 4, fs = Math.round(pw * 0.34);
  const doors = jig.pieces.sort((a, b) => a.row - b.row || a.col - b.col).map(p => {
    const d = p.row * 6 + p.col + 1;
    const cx = p.col * pw + pw / 2, cy = p.row * ph + ph / 2;
    // one path + one number per door; opening tweens their colours (stacked layers would overlap the numbers)
    return `<g id="d${d}" class="sa-door" style="transform-origin:${f1(cx)}px ${f1(cy)}px"><path d="${p.d}" fill="${c.closed}" stroke="${c.rule}" stroke-width="2.5"/>
      <text x="${f1(cx)}" y="${f1(cy + fs * 0.36)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${c.num}">${d}</text>${d === next ? `
      <path class="sa-wip" d="${p.d}" fill="none" stroke="${c.hot}" stroke-width="6" stroke-dasharray="16 12" style="opacity:0"/>` : ''}</g>`;
  }).join('');
  return `<svg id="cal" width="${GRID.w}" height="${GRID.h}" viewBox="0 0 ${GRID.w} ${GRID.h}" style="position:absolute; left:${GRID.x}px; top:${GRID.y}px; overflow:visible" aria-hidden="true">${doors}</svg>`;
}

export function adventStoryMotion(v: Variant, c: AdventStoryCopy): Motion {
  const key = 'story-advent';
  const navy = GROUNDS.navy;
  const n = c.features.length;
  const col: DoorColours = { closed: navy.band, rule: navy.rule, num: navy.soft, hot: navy.device, done: navy.hotText, bg: navy.bg };
  if (n > 10) throw new Error('at most 10 features fit the list');
  const list = c.features.map((f, i) => {
    const col = i < 5 ? 0 : 1, row = i % 5;
    return `<p class="sa-it" id="it${i + 1}" style="left:${LIST.xs[col]}px; top:${LIST.top + row * LIST.row}px"><b>${i + 1}</b>${h(f)}</p>`;
  }).join('');
  const body = `
  <div class="sa-tree" id="tree"><img src="${c.tree.src}" alt="" style="object-position:${c.tree.pos ?? '50% 50%'}"></div>
  <div id="snow">${SNOW.map((f, i) => `<i class="sa-f" id="f${i}" style="left:${f.x}px; top:${f.y}px; width:${2 * f.r}px; height:${2 * f.r}px; opacity:${f.o}"></i>`).join('')}</div>
  <div id="cal-wrap">${calendar(col, n + 1)}</div>
  <div id="t-normal">
    <p class="sa-h" style="top:420px">${h(c.normal[0])}</p>
    <p class="sa-s" style="top:506px">${h(c.normal[1])}</p>
  </div>
  <div id="t-dev">
    <p class="sa-h" style="top:420px"><span class="hot">${h(c.dev[0])}</span>${h(c.dev[1])}</p>
    <p class="sa-s" style="top:506px">${h(c.dev[2])}</p>
  </div>
  <div id="list">${list}
    <p class="sa-next" id="next" style="top:${NEXT_Y}px"><b>${n + 1}</b>${h(c.next)}</p>
  </div>
  <div id="greet">
    ${c.greet.map((g, i) => `<p class="sa-g${i === 0 ? ' hot' : ''}" style="top:${450 + i * 100}px">${h(g)}</p>`).join('')}
    <p class="sa-ps" id="ps" style="top:${450 + c.greet.length * 100 + 40}px">${h(c.ps)}</p>
  </div>`;

  const css = `
.sa-tree { position: absolute; left: 0; top: 900px; width: ${W}px; height: 820px; overflow: hidden;
  -webkit-mask-image: linear-gradient(transparent 0, #000 24%, #000 78%, transparent 100%); mask-image: linear-gradient(transparent 0, #000 24%, #000 78%, transparent 100%); }
.sa-tree img { position: absolute; inset: -30px; width: calc(100% + 60px); height: calc(100% + 60px); object-fit: cover; }
#snow { position: absolute; inset: 0; z-index: 1; overflow: hidden; }
.sa-f { position: absolute; border-radius: 50%; background: #fff; }
#cal-wrap, #t-normal, #t-dev, #list, #greet { position: absolute; inset: 0; z-index: 2; }
#t-dev > *, #list > *, #greet > * { opacity: 0; }
.sa-h { position: absolute; left: ${X0}px; width: ${CW}px; margin: 0; text-align: center; font-size: 68px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: var(--g-ink); white-space: nowrap; }
.sa-h .hot, .sa-g.hot { color: var(--g-hot); }
.sa-s { position: absolute; left: ${X0}px; width: ${CW}px; margin: 0; text-align: center; font-size: 48px; font-weight: 600; color: var(--g-soft); white-space: nowrap; }
.sa-it { position: absolute; margin: 0; width: ${W / 2 - X0 - 30}px; font-size: 42px; font-weight: 700; line-height: 1.2; color: var(--g-ink); white-space: nowrap; }
.sa-it b, .sa-next b { display: inline-block; width: 80px; color: var(--g-accent); font-variant-numeric: tabular-nums; }
.sa-next { position: absolute; left: ${X0}px; width: ${CW}px; margin: 0; text-align: center; font-size: 50px; font-weight: 700; color: var(--g-ink); white-space: nowrap; }
.sa-next b { width: auto; margin-right: 20px; color: var(--g-hot); }
.sa-g { position: absolute; left: ${X0}px; width: ${CW}px; margin: 0; text-align: center; font-size: 84px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: var(--g-ink); white-space: nowrap; }
.sa-ps { position: absolute; left: ${X0}px; width: ${CW}px; margin: 0; text-align: center; font-size: 52px; font-weight: 700; color: var(--g-ink); white-space: nowrap; transform-origin: 50% 50%; }
.sa-door { transform-box: view-box; }
`;

  const frameHtml = frame({ ground: 'navy', kind: 'story', kicker: 'Advent', device: v.device, src: '', rows: { headTop: 220 }, masthead: true, body });

  const script = `
const D = DATA, T = D.T, END = ${DURATION};
// the swap: the normal calendar's title drops away, the developer's comes in
cue('punch-main', T.swap);
tl.to('#t-normal > *', { y: -40, autoAlpha: 0, duration: 0.25, ease: 'power2.in', stagger: 0.04 }, T.swap - 0.25);
tl.fromTo('#t-dev .sa-h', { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)', immediateRender: false }, T.swap);
riseIn('#t-dev .sa-s', T.swap + 0.35, { dur: 0.35 });

// frame 0 shows the tree low under the calendar; it sinks away when the doors start
tl.set('#tree', { y: D.treeLow }, 0);
tl.to('#tree', { y: D.treeLow + 360, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, T.door0 - 0.55);

// the doors: each pops open coral, settles to the done colour when the next opens; its feature rises into the list
for (let d = 1; d <= D.n; d++) {
  const t = T.door0 + (d - 1) * T.step;
  tl.fromTo('#d' + d, { scale: 1 }, { keyframes: [{ scale: 1.22, duration: 0.12, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'back.out(3)' }] }, t);
  tl.to('#d' + d + ' path', { attr: { fill: D.c.hot, stroke: D.c.bg }, duration: 0.12 }, t);
  tl.to('#d' + d + ' text', { attr: { fill: D.c.bg }, duration: 0.12 }, t);
  if (d < D.n) tl.to('#d' + d + ' path', { attr: { fill: D.c.done }, duration: 0.25 }, t + T.step);
  tl.fromTo('#it' + d, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, t + 0.08);
  cue('pop', t + 0.1, { sel: '#d' + d });
}
// the next door: a dashed coral outline (under construction), it wobbles three times, the line says why
tl.to('#d' + (D.n + 1) + ' .sa-wip', { opacity: 1, duration: 0.2 }, T.next - 0.1);
[0, 1.1, 2.2].forEach((dt, k) => {
  tl.to('#d' + (D.n + 1), { keyframes: Array.from({ length: 6 }, (_, i) => ({ rotation: i % 2 ? -10 : 10, scale: 1.12, duration: 0.08 })).concat([{ rotation: 0, scale: 1, duration: 0.14 }]) }, T.next + dt);
  cue('rattle', T.next + dt, { dur: 0.6, i: k });
});
riseIn('#next', T.next + 0.15, { dur: 0.4 });

// the greeting: everything lifts away, the tree rises
cue('key', T.greet);
tl.to(['#t-dev > *', '#cal-wrap', '#list'], { y: -80, autoAlpha: 0, duration: 0.35, ease: 'power2.in', stagger: 0.05 }, T.greet - 0.35);
tl.fromTo('#tree', { y: 260, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', immediateRender: false }, T.greet + 0.15);
riseIn('#greet .sa-g', T.greet + 0.15, { stagger: 0.22, dur: 0.4 });
riseIn('#ps', T.ps, { dur: 0.4 });
flash('#ps', T.ps + 1.8);
D.snow.forEach((f, i) => tl.to('#f' + i, { y: f.drift, x: f.side * 28, duration: END, ease: 'none' }, 0));
cue('outro', T.outro);
tl.set({}, {}, END);
`;
  return {
    key, duration: DURATION, coverAt: 0.05, safe: { x0: 65, y0: 190, x1: 1015, y1: 1720 },
    qaAt: [0.05, T.swap + 0.6, T.door0 + 2.5 * STEP, T.door0 + 9 * STEP + 0.5, T.next + 0.8, T.greet + 1.2, T.ps + 0.8, DURATION - 0.1],
    html: composition({ key, title: 'Story Advent calendar (a feature behind every door)', duration: DURATION, frameHtml, css, data: { T, n, snow: SNOW, treeLow: 330, c: col }, script }),
  };
}
