// "Dear Santa" (funny fact, owner 2026-12-17): the Christmas sequel to the pile of shame. Everyone has unsolved puzzles and
// wishes for more. Nobody is named: the letter's two numbers are public on one profile (`shelf-santa`, row 'letter'),
// everything else is an aggregate. Photo plates are ComfyUI stills with empty areas (lab SA1, content/labs/SA1/plates.json);
// the writing, the numbers and every box picture are added here. A missing plate is drawn as a labelled wireframe.
//   1 cover   coral poster "Dear Santa," running on into the handwritten letter;
//   2 pile    all unsolved puzzles, a floor covered in real boxes;
//   3 wishes  the wish lists of people who already have a pile, an endless paper roll;
//   4 xmas    Christmas puzzles still unsolved, real boxes under the tree;
//   5 top     the five most wished-for puzzles;
//   6 jan     the developer's own wish (owner 2026-12-17): a note on the desk;
//   7 close   the sealed envelope, "P.S." with the question and "P.P.S." with the joke.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fetchBoxes } from '../data/boxes.ts';
import { query, type QueryResult } from '../data/db.ts';
import {
  CW, FEED, FEED_H, GROUNDS, W, X0, X1, f1, frame, groundVars, posterTopPath, seamReach, slide, slotOf,
  type SlideCtx, type Variant,
} from '../design/house.ts';
import { escapeHtml as h, fmtInt } from '../design/page.ts';
import { ROOT } from '../render/server.ts';

export const POST = 'fun-shelf'; // funny fact: coral poster
const KICKER = 'Dear Santa';
/** The pile of shame post's count (12 Nov 2026, published): collections and unsolved puzzles have both grown since. */
const NOV = { unsolved: 39_179, day: '12 November' };
const HAND = '/content/labs/GV1/assets/lazy_dog.ttf';

type PlateKey = 'letter' | 'floor' | 'scroll' | 'tree' | 'note' | 'envelope';
interface Plate { src: string; /** Top-left offset and scale of the 1360×1088 plate on the slide. */ k?: number; dx?: number; dy?: number }
const PLATES_FILE = join(ROOT, 'content/labs/SA1/plates.json');
const PLATES: Partial<Record<PlateKey, Plate>> = existsSync(PLATES_FILE) ? JSON.parse(readFileSync(PLATES_FILE, 'utf8')) : {};
const PW = 1360, PH = 1088;

export interface Box { puzzle: string; brand: string; pieces: number; n: number; of: number; ar: number; img: string }
export interface SantaSpec {
  letter: { unsolved: number; wishes: number }; collected: number; unsolved: number; collections: number; biggest: number; pct: number;
  wishers: number; wishes: number; xmas: { owned: number; unsolved: number; pct: number }; wish: Box[]; xmasBoxes: Box[]; pile: Box[]; asOf: string; src: string;
}

export async function buildSantaSpec(o: { fresh: boolean }): Promise<{ spec: SantaSpec; facts: Record<string, QueryResult> }> {
  const facts = { 'shelf-santa': query('shelf-santa', { fresh: o.fresh }), 'santa-boxes': query('santa-boxes', { fresh: o.fresh }) };
  const row = (k: string) => { const r = facts['shelf-santa'].rows.find(x => x.fact === k); if (!r) throw new Error(`shelf-santa: no "${k}" row`); return r; };
  const boxes = facts['santa-boxes'].rows, urls = await fetchBoxes(boxes.map(b => b.image));
  const of = (kind: string): Box[] => boxes.filter(b => b.kind === kind && urls.has(b.image))
    .map(b => ({ puzzle: b.puzzle, brand: b.brand, pieces: +b.pieces, n: +b.n, of: +b.of, ar: +b.image_ratio || 1.36, img: urls.get(b.image)! }));
  const all = row('all'), x = row('christmas'), l = row('letter'), w = row('pile_and_wishes');
  const asOf = new Date(facts['shelf-santa'].queried_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Prague' });
  const spec: SantaSpec = {
    letter: { unsolved: +l.a, wishes: +l.b }, collected: +all.a, unsolved: +all.b, collections: +all.c, pct: Math.round((100 * +all.b) / +all.a), biggest: +row('biggest_pile').a,
    wishers: +w.b, wishes: +w.c, xmas: { owned: +x.a, unsolved: +x.b, pct: Math.round((100 * +x.b) / +x.a) },
    wish: of('wish').slice(0, 5), xmasBoxes: of('xmas'), pile: of('pile'), asOf, src: `Data: myspeedpuzzling.com · ${asOf}`,
  };
  if (spec.wish.some(b => b.brand !== 'Ravensburger' || b.pieces !== 500)) throw new Error('dear-santa: alt text and brand tag assume five Ravensburger 500s');
  if (spec.letter.wishes <= spec.letter.unsolved || spec.unsolved <= NOV.unsolved || spec.xmas.pct <= spec.pct) throw new Error('dear-santa: a punchline no longer holds, rethink the copy');
  return { facts, spec };
}

// ---------------------------------------------------------------- helpers
const at = (left: number, top: number, width: number, size: number, inner: string, extra = '') =>
  `<p class="h-abs" style="left:${f1(left)}px; top:${f1(top)}px; width:${f1(width)}px; font-size:${size}px; line-height:1.22; color:var(--g-ink)${extra}">${inner}</p>`;
const hot = (t: string) => `<span style="color:var(--c-hot)">${t}</span>`;
const FONT = `<style>@font-face { font-family: 'Santa Hand'; src: url('${HAND}'); }</style>`;
/** Handwriting in ink on paper, slightly tilted like the sheet. */
const hand = (left: number, top: number, width: number, size: number, inner: string, rot = 0, extra = '') =>
  `<p data-qa-bg="#f4f4f2" style="position:absolute; left:${f1(left)}px; top:${f1(top)}px; width:${f1(width)}px; font-family:'Santa Hand'; font-size:${size}px; line-height:1.12; color:#1d2b5c; transform:rotate(${rot}deg); transform-origin:0 0${extra}">${inner}</p>`;
/** The plate in a window of the slide; without one, a labelled wireframe. `fade` blends its top into the navy ground. */
function photo(key: PlateKey, top: number, height: number, note: string, fade = true): string {
  const p = PLATES[key];
  if (!p) return `<div style="position:absolute; left:0; top:${top}px; width:${W}px; height:${height}px; background:repeating-linear-gradient(135deg, #2e3747 0 22px, #283142 22px 44px)"></div>
    <p data-qa-small data-qa-bg="#1d2431" style="position:absolute; right:92px; top:${top + 96}px; padding:8px 16px; background:#1d2431; color:#97a5f9; font-size:24px">PHOTO: ${h(note)}</p>`;
  const k = p.k ?? W / PW, mask = fade ? 'linear-gradient(to bottom, transparent 0, #000 90px)' : 'none';
  return `<div style="position:absolute; left:0; top:${top}px; width:${W}px; height:${height}px; overflow:hidden; -webkit-mask-image:${mask}; mask-image:${mask}">
    <img src="${p.src}" alt="" style="position:absolute; left:${f1(p.dx ?? (W - PW * k) / 2)}px; top:${f1(p.dy ?? 0)}px; width:${f1(PW * k)}px; height:${f1(PH * k)}px"></div>`;
}
const wirePaper = (x: number, y: number, w: number, hh: number, rot = 0) => `<div style="position:absolute; left:${x}px; top:${y}px; width:${w}px; height:${hh}px; background:#f4f4f2; transform:rotate(${rot}deg); box-shadow:0 18px 40px rgba(8,11,18,.5)"></div>`;
const boxImg = (b: Box, x: number, y: number, w: number, hh: number, rot: number, shadow = '0 3px 5px rgba(6,8,14,.55), 0 16px 26px rgba(6,8,14,.5)') =>
  `<img src="${b.img}" alt="" style="position:absolute; left:${f1(x)}px; top:${f1(y)}px; width:${f1(w)}px; height:${f1(hh)}px; object-fit:cover; transform:rotate(${f1(rot)}deg); box-shadow:${shadow}; border-radius:2px">`;
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

// ---------------------------------------------------------------- slides
export function santaSlides(v: Variant, s: SantaSpec): string[] {
  const N = 7, ctx = (i: number): SlideCtx => ({ v, post: POST, slide: i, of: N });
  const brands = (bs: Box[]) => `Box art: ${[...new Set(bs.map(b => b.brand))].slice(0, 4).join(', ')} · ${s.asOf}`;

  const cover = () => {
    const x = ctx(1), topG = GROUNDS[v.ground(slotOf(x, 'cover'))], base = GROUNDS[v.posterBase ?? 'navyDeep'];
    const seam = 176 + 130 + 60 + seamReach().up, top = seam - 70;
    const head = `<div style="${groundVars(topG)}" data-qa-bg="${topG.bg}"><h1 class="h-title" style="top:${FEED.contentTop - 34}px; width:${CW}px; font-size:150px; line-height:1; letter-spacing:-0.03em">Dear Santa,</h1></div>`;
    const under = `${photo('letter', top, FEED.footRule - top, 'desk from above, blank letter paper', false)}<svg class="h-poster-top" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true"><path d="${posterTopPath(seam)}" fill="${topG.bg}"/></svg>${head}`;
    const paper = PLATES.letter ? '' : wirePaper(120, seam + 70, 840, 640, -1.5);
    const body = `${FONT}${paper}
      ${hand(185, seam + 145, 780, 84, `I have <b>${s.letter.unsolved}</b> unsolved puzzles.`, -1.5)}
      ${hand(185, seam + 355, 780, 84, `Please bring <b>${s.letter.wishes}</b> more.`, -1.5)}
      ${hand(330, seam + 520, 620, 56, 'One puzzler on MSP<br>(we won’t say the name)', -1.5)}`;
    return frame({ ground: base.key, kicker: KICKER, idx: [1, N], device: v.device, body, src: `A real pile and a real wish list · ${s.asOf}`, under, noRule: true, headGround: topG.key });
  };

  const pile = () => {
    const top = 470, height = FEED.footRule - top, r = rng(41), cols = 6, rows = 5, cw = W / cols, ch = (height - 60) / rows;
    const spots = Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols), z: r() })).sort((a, b) => a.z - b.z);
    const heap = spots.map((p, i) => {
      const b = s.pile[i % s.pile.length], w = b.ar >= 1 ? 236 : 236 * b.ar, hh = w / b.ar;
      return boxImg(b, p.c * cw + cw / 2 - w / 2 + (r() - 0.5) * 60, top + 70 + p.r * ch + ch / 2 - hh / 2 + (r() - 0.5) * 40, w, hh, (r() - 0.5) * 44);
    }).join('');
    return slide(ctx(2), 'data', {
      kicker: KICKER, src: brands(s.pile), title: `${fmtInt(s.unsolved)} puzzles are still waiting on your shelves`, titleSize: 's',
      body: `${photo('floor', top, height, 'dark wooden floor from above, fairy lights at the edges')}<div style="position:absolute; left:0; top:${top}px; width:${W}px; height:${height}px; overflow:hidden"><div style="position:absolute; left:0; top:${-top}px">${heap}</div></div>`
        + at(X0, 318, CW, 34, `From ${fmtInt(s.collections)} collections on MSP. On ${NOV.day} it was ${fmtInt(NOV.unsolved)}. You had one job.`, '; font-weight:600')
        + at(X0, 418, CW, 30, `Biggest pile: ${hot(`<b>${fmtInt(s.biggest)}</b>`)}. We hope that shelf is bolted to the wall.`, '; color:var(--g-soft)'),
    }).html;
  };

  const wishes = () => {
    const top = 400, height = FEED.footRule - top;
    const list = ['a 500', 'another 500', 'the cat one', 'a 1000', 'one more 500', '(I can stop any time)'];
    const paper = PLATES.scroll ? '' : wirePaper(250, top, 580, height);
    return slide(ctx(3), 'data', {
      kicker: KICKER, src: s.src, title: `But you still want ${fmtInt(s.wishes)} more`, titleSize: 's',
      body: `${FONT}${photo('scroll', top, height, 'an endless blank paper roll down a navy wall and over the floor')}${paper}`
        + at(X0, 262, CW, 34, `From the wish lists of ${hot(`<b>${s.wishers} puzzlers</b>`)} on MSP. Every one of them already has a pile at home.`, '; font-weight:600')
        + list.map((t, i) => hand(310, top + 170 + i * 88, 480, 58, `${t.startsWith('(') ? '' : '– '}${h(t)}`)).join(''),
    }).html;
  };

  const xmas = () => {
    const top = 440, height = FEED.footRule - top, floor = 1085;
    const bs = s.xmasBoxes.filter(b => b.ar > 1).slice().sort((a, b) => b.n / b.of - a.n / a.of).slice(0, 4);
    const w = 300, spots = [[70, floor - 250, -2], [390, floor - 250, 1.5], [710, floor - 250, -1], [390, floor - 20, 0]];
    const boxes = bs.slice(0, 3).map((b, i) => {
      const hh = w / b.ar, [x, , rot] = spots[i], y = floor - hh - 40;
      return boxImg(b, x, y, w, hh, rot) + `<p data-qa-bg="#ec726f" style="position:absolute; left:${x + w / 2 - 140}px; top:${f1(y + hh + 14)}px; width:280px; padding:8px 0 10px; text-align:center; background:#ec726f; color:#1d2433; border-radius:8px; font-size:30px; line-height:1.1; font-weight:800">${Math.round((100 * b.n) / b.of)}% of owners<br>haven’t solved it</p>`;
    }).join('');
    return slide(ctx(4), 'data', {
      kicker: KICKER, src: brands(bs), title: `${s.xmas.pct}% of the Christmas puzzles you own are still unsolved`, titleSize: 's',
      body: photo('tree', top, height, 'under the Christmas tree, empty floor') + boxes
        + at(X0, 318, CW, 34, `${fmtInt(s.xmas.unsolved)} of ${fmtInt(s.xmas.owned)} in your collections on MSP. For all puzzles it’s ${s.pct}%. There’s still time!`, '; font-weight:600'),
    }).html;
  };

  const topWishes = () => {
    const [a, ...rest] = s.wish, aw = 560, ah = aw / a.ar, y0 = 290, rh = 150;
    const rows = rest.map((b, i) => {
      const y = y0 + ah + 44 + Math.floor(i / 2) * (rh + 20), x = X0 + (i % 2) * (CW / 2 + 10), w = 176, hh = w / b.ar;
      return boxImg(b, x, y, w, hh, 0) + at(x + w + 20, y, CW / 2 - w - 40, 30, h(b.puzzle.replace('Puzzling Emotions - ', '')), '; font-weight:700; line-height:1.12') + at(x + w + 20, y + 78, 220, 30, `${b.n} wish lists`, '; color:var(--g-soft); white-space:nowrap');
    }).join('');
    return slide(ctx(5), 'data', {
      kicker: KICKER, src: brands(s.wish), title: 'What Santa hears most', titleSize: 's',
      body: boxImg(a, X0, y0, aw, ah, -1.5) + at(X0 + aw + 40, y0 + 30, CW - aw - 40, 130, hot(String(a.n)), '; font-weight:800; line-height:1')
        + at(X0 + aw + 40, y0 + 172, CW - aw - 40, 30, 'MSP wish lists want', '; font-weight:600') + at(X0 + aw + 40, y0 + 222, CW - aw - 40, 38, h(a.puzzle), '; font-weight:800; line-height:1.15') + rows,
    }).html;
  };

  /** "the MSP tech guy" (owner's wording) stays in the title: a bare "Jan" was read as January (Advent Reel review, 2026-12-10). */
  const jan = () => {
    const top = 420, height = FEED.footRule - top;
    const paper = PLATES.note ? '' : wirePaper(190, top + 110, 700, 560, -2);
    return slide(ctx(6), 'data', {
      kicker: KICKER, src: 'myspeedpuzzling.com', title: 'And what does Jan, the MSP tech guy, wish for?', titleSize: 's',
      body: `${FONT}${photo('note', top, height, 'a note on the developer’s desk, laptop edge, coffee mug')}${paper}`
        + hand(250, top + 190, 600, 88, 'Android app approved by Google', -2) + hand(262, top + 500, 600, 128, '<b>ASAP!!!</b>', -2)
        + at(X0, 318, CW, 34, 'Our app is out on iPhone. The Android one is still waiting for Google.', '; font-weight:600'),
    }).html;
  };

  const close = () => {
    const top = 520, height = FEED.footRule - top;
    const paper = PLATES.envelope ? '' : wirePaper(200, top + 130, 680, 420, 2);
    return slide(ctx(7), 'data', {
      kicker: KICKER, src: s.src, title: 'P.S. What is on your list for Santa?',
      body: `${photo('envelope', top, height, 'sealed envelope, coral wax seal, fir branch')}${paper}`
        + at(X0, 375, CW, 52, `P.P.S. We know it’s ${hot('<b>a puzzle</b>')}.`, '; font-weight:700'),
    }).html;
  };

  return [cover(), pile(), wishes(), xmas(), topWishes(), jan(), close()];
}

export function santaAlt(s: SantaSpec): string[] {
  const x = s.xmasBoxes.filter(b => b.ar > 1).slice().sort((a, b) => b.n / b.of - a.n / a.of).slice(0, 3), [a, ...rest] = s.wish;
  return [
    `Cover: a handwritten letter on a desk. Dear Santa, I have ${s.letter.unsolved} unsolved puzzles. Please bring ${s.letter.wishes} more. Signed: one puzzler on MSP (we won't say the name).`,
    `${fmtInt(s.unsolved)} puzzles are still waiting unsolved in ${fmtInt(s.collections)} MySpeedPuzzling collections. On ${NOV.day} it was ${fmtInt(NOV.unsolved)}. The biggest pile has ${fmtInt(s.biggest)} puzzles. A wooden floor covered in puzzle boxes.`,
    `But you still want ${fmtInt(s.wishes)} more: the wish lists of ${s.wishers} puzzlers on MSP who already have a pile at home. A long paper list in handwriting: a 500, another 500, the cat one, a 1000, one more 500 (I can stop any time).`,
    `${s.xmas.pct}% of the Christmas puzzles you own are still unsolved, ${fmtInt(s.xmas.unsolved)} of ${fmtInt(s.xmas.owned)}. For all puzzles it is ${s.pct}%. Three boxes under a Christmas tree, with the share of their owners who haven't solved them: ${x.map(b => `${b.puzzle} ${Math.round((100 * b.n) / b.of)}%`).join(', ')}.`,
    `What Santa hears most: ${a.puzzle} is on ${a.n} wish lists. Then ${rest.map(b => `${b.puzzle} on ${b.n}`).join(', ')}. All by Ravensburger, 500 pieces.`,
    'And what does Jan, the MSP tech guy, wish for? Our app is out on iPhone, the Android one is still waiting for Google. A handwritten note on a desk: Android app approved by Google ASAP!!!',
    'P.S. What is on your list for Santa? P.P.S. We know it\'s a puzzle. A white envelope with a coral wax seal.',
  ];
}

export function santaCaption(s: SantaSpec): string {
  const a = s.wish[0];
  return [
    `Dear Santa, I have ${s.letter.unsolved} unsolved jigsaw puzzles. Please bring ${s.letter.wishes} more 🎅`,
    '',
    `That's one puzzler on MSP, with a real pile and a real wish list. We won't say the name. And ${s.wishers} of you have a pile at home and ${fmtInt(s.wishes)} more puzzles on your wish lists.`,
    '',
    `Altogether ${fmtInt(s.unsolved)} puzzles in your collections are waiting to be solved. In November it was ${fmtInt(NOV.unsolved)}. Some of that is new collections, some of it is you.`,
    '',
    `The puzzle Santa hears about most is ${a.puzzle} by @ravensburgerglobal, on ${a.n} wish lists.`,
    '',
    'Jan, the MSP tech guy, has only one wish this year, and it\'s on slide 6.',
    '',
    'Send this to whoever is about to buy you another one, with the name of the right box.',
    '',
    'P.S. What is on your list for Santa?',
    'P.P.S. We know it\'s a puzzle. Which one?',
    '',
    '#speedpuzzling #jigsawpuzzle #christmaspuzzle #ravensburger',
  ].join('\n');
}
