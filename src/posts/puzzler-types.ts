// "8 kinds of puzzlers. Which one are you?" (owner picked 2026-12-13, two days after the Puzzled 2026 launch): the eight
// Puzzled personalities across the whole community, from `puzzled-personalities` and `puzzled-countries` (the app's own
// rule, PersonalityCalculator). Type icons = the app's badge icons (own work, assets/puzzled-types/).
//   1 cover      the eight icons on eight generator pieces, the last one just lifted;
//   2 split      how common each type is;
//   3–4 types    what a typical one looks like, four per slide;
//   5 metronome  few puzzlers, a lot of puzzles;
//   6 speed      median solo 500 per type on a time line, not a ranking: two ahead, six close together (77–83 min);
//   7 countries  the type each country leans to (only clear leans, see LEAN);
//   8 close      the ninth piece is you + where to find your type.
import { query, type QueryResult } from '../data/db.ts';
import {
  CW, FEED, FEED_H, GROUNDS, W, X0, X1, f1, frame, groundVars, posterTopPath, seamReach, slide, slotOf,
  type SlideCtx, type Variant,
} from '../design/house.ts';
import { escapeHtml as h, fmtInt } from '../design/page.ts';
import { flagUrl } from '../design/svg.ts';
import { DISC, fitAll, roomiestCut, type Fit, type Hull } from '../pieces/fit.ts';
import { generateJigsaw, type Piece } from '../pieces/jigsaw.ts';
import HULLS from '../../assets/puzzled-types/hulls.json' with { type: 'json' };

export const POST = 'fun-types';
const KICKER = 'Puzzled 2026 · The eight types';

type Key = 'explorer' | 'weekender' | 'no_peeking' | 'event_regular' | 'zen' | 'steady' | 'team_player' | 'marathoner';
/** Names as in the app (translations puzzled.personality.*); `habit` = what the type is picked by, in a few words. */
const TYPES: Record<Key, { name: string; plural: string; habit: string }> = {
  explorer: { name: 'The Explorer', plural: 'Explorers', habit: 'brand after brand' },
  weekender: { name: 'The Weekend Puzzler', plural: 'Weekend Puzzlers', habit: 'Saturday and Sunday' },
  no_peeking: { name: 'The No-Peeker', plural: 'No-Peekers', habit: 'skips the box picture' },
  event_regular: { name: 'The Event Regular', plural: 'Event Regulars', habit: 'often at events' },
  zen: { name: 'The Zen Puzzler', plural: 'Zen Puzzlers', habit: 'no clock needed' },
  steady: { name: 'The Metronome', plural: 'Metronomes', habit: 'month after month' },
  team_player: { name: 'The Team Player', plural: 'Team Players', habit: 'pairs and teams' },
  marathoner: { name: 'The Marathoner', plural: 'Marathoners', habit: 'goes for the big ones' },
};
const KEYS = Object.keys(TYPES) as Key[];
const COUNTRY: Record<string, string> = { us: 'USA', cz: 'Czechia', se: 'Sweden', nl: 'Netherlands', fi: 'Finland', dk: 'Denmark', au: 'Australia', de: 'Germany', ca: 'Canada', fr: 'France', gb: 'UK' };

export interface TypeRow { key: Key; n: number; oneIn: number; solves: number; medianSolves: number; brands: number; months: number; med500: number; timed: number; weekend: number; event: number; unboxed: number; group: number; noClock: number; big: number }
export interface CountryRow { code: string; puzzlers: number; key: Key; n: number; pct: number; overall: number }
export interface TypesSpec { total: number; totalSolves: number; all: TypeRow; noLean: string[]; deExplorers: number; medianSolves: number; types: TypeRow[]; countries: CountryRow[]; dayOfYear: number; asOf: string; src: string }

/** A country's lean is shown only when it is clear: at least 1.3× the community's share and 2.5 standard errors over it. */
const LEAN = { lift: 1.3, z: 2.5 };

export function buildTypesSpec(o: { fresh: boolean }): { spec: TypesSpec; facts: Record<string, QueryResult> } {
  const facts = { 'puzzled-personalities': query('puzzled-personalities', { fresh: o.fresh }), 'puzzled-countries': query('puzzled-countries', { fresh: o.fresh }) };
  const rows = facts['puzzled-personalities'].rows, all = rows.find(r => r.kind === 'all');
  if (!all) throw new Error('puzzled-personalities: no "all" row');
  const total = +all.puzzlers;
  const rowOf = (key: string): TypeRow => {
    const r = rows.find(x => x.kind === key);
    if (!r) throw new Error(`puzzled-personalities: no ${key}`);
    if (+r.timed_500_puzzlers < 100) throw new Error(`puzzled-personalities: thin 500 median for ${key}`);
    return {
      key: key as Key, n: +r.puzzlers, oneIn: total / +r.puzzlers, solves: +r.solves, medianSolves: Math.round(+r.median_solves), brands: Math.round(+r.median_brands), months: Math.round(+r.median_months),
      med500: +r.median_500_min, timed: +r.timed_500_puzzlers, weekend: +r.weekend_pct, event: +r.event_pct, unboxed: +r.unboxed_pct, group: +r.group_pct, noClock: +r.no_clock_pct, big: +r.big_pct,
    };
  };
  const types = KEYS.map(rowOf).sort((a, b) => b.n - a.n);
  const best = new Map<string, CountryRow & { lift: number }>();
  for (const r of facts['puzzled-countries'].rows) {
    const n = +r.n, N = +r.puzzlers, p = +r.community_pct / 100, lift = +r.lift;
    const z = (n - N * p) / Math.sqrt(N * p * (1 - p));
    if (lift < LEAN.lift || z < LEAN.z || (best.get(r.country)?.lift ?? 0) >= lift) continue;
    best.set(r.country, { code: r.country, puzzlers: N, key: r.kind as Key, n, pct: (100 * n) / N, overall: 0, lift });
  }
  // One source for the community's share, so a type never reads 8% on one slide and 9% on another.
  for (const c of best.values()) c.overall = share(types.find(t => t.key === c.key)!.n, total);
  const q = facts['puzzled-personalities'].queried_at;
  const asOf = new Date(q).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Prague' });
  const dayOfYear = Math.ceil((Date.parse(q) - Date.parse('2026-01-01T00:00:00Z')) / 86_400_000);
  const de = facts['puzzled-countries'].rows.find(r => r.country === 'de' && r.kind === 'explorer');
  if (!de) throw new Error('puzzled-countries: no German Explorers (caption)');
  const deExplorers = +de.pct;
  const noLean = [...new Set(facts['puzzled-countries'].rows.map(r => r.country))].filter(c => !best.has(c)).map(c => (c === 'gb' ? 'the UK' : COUNTRY[c] ?? c.toUpperCase()));
  return { facts, spec: { total, all: rowOf('all'), noLean, deExplorers, totalSolves: +all.solves, medianSolves: Math.round(+all.median_solves), types, countries: [...best.values()].sort((a, b) => b.pct - a.pct), dayOfYear, asOf, src: `Data: myspeedpuzzling.com · ${asOf}` } };
}

// ---------------------------------------------------------------- helpers
const of = (s: TypesSpec, k: Key) => s.types.find(t => t.key === k)!;
const pc = (v: number) => `${Math.round(v)}%`;
const share = (a: number, b: number) => (100 * a) / b;
const icon = (k: Key, x: number, y: number, px: number, rot = 0) =>
  `<img src="/assets/puzzled-types/${k}.svg" alt="" style="position:absolute; left:${f1(x)}px; top:${f1(y)}px; width:${f1(px)}px; height:${f1(px)}px${rot ? `; transform:rotate(${rot}deg)` : ''}">`;
const svg = (inner: string) => `<svg style="position:absolute; left:0; top:0" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true">${inner}</svg>`;
const at = (left: number, top: number, width: number, size: number, inner: string, extra = '') =>
  `<p class="h-abs" style="left:${f1(left)}px; top:${f1(top)}px; width:${f1(width)}px; font-size:${size}px; line-height:1.22; color:var(--g-ink)${extra}">${inner}</p>`;
const small = (top: number, inner: string) => `<p class="h-abs" data-qa-small style="top:${top}px; width:${CW}px; font-size:24px; line-height:1.35; color:var(--g-soft)">${inner}</p>`;
const hot = (t: string) => `<span style="color:var(--c-hot)">${t}</span>`;
/** Piece colours under the coral icons: sky and indigo, like a checkerboard (brand colours, never white). */
const fillOf = (p: Piece) => ((p.col + p.row) % 2 ? '#4e54c8' : '#69b3fe');
const hull = (k: Key) => HULLS[k] as Hull;
/** Free space kept between an icon and every edge of its piece, as a share of the piece (owner, 2026-12-14: no icon may touch a knob or bite). */
const GAP = 0.09;
const fitted = (k: Key, f: Fit) => icon(k, f.x - f.px / 2, f.y - f.px / 2, f.px);
const piecePath = (p: Piece, fill: string, edge = 'var(--g-bg)', sw = 4) => `<path d="${p.d}" fill="${fill}" stroke="${edge}" stroke-width="${sw}" stroke-linejoin="round"/>`;
/** Icons on interlocking pieces (their navy outlines vanish on the navy ground without one), in the cut that gives them the most room. */
function iconGrid(keys: Key[], cols: number, x: number, y: number, cell: number, cellW = cell, max = cell * 0.68): string {
  const rows = Math.ceil(keys.length / cols);
  const { jig, fits } = roomiestCut({ cols, rows, width: cellW * cols, height: cell * rows, x, y, tabSize: 0.15 }, j => j.pieces, keys.map(hull), max, cell * GAP);
  return svg(jig.pieces.map(p => piecePath(p, fillOf(p))).join('')) + fits.map((f, i) => fitted(keys[i], f)).join('');
}
/** One loose piece with two knobs and two bites, cut from the middle of a 3 × 3 puzzle; all eight icons share one size. */
function loosePiece(k: Key, cx: number, cy: number, cell: number, fill: string, seed = 8): string {
  const p = generateJigsaw({ cols: 3, rows: 3, width: cell * 3, height: cell * 3, x: cx - cell * 1.5, y: cy - cell * 1.5, seed, tabSize: 0.145 }).pieces[4];
  return svg(piecePath(p, fill)) + fitted(k, fitAll(KEYS.map(() => p), KEYS.map(hull), cell * 0.66, cell * GAP)[KEYS.indexOf(k)]);
}
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0] ?? '');
const under1 = (v: number) => (v > 0 && v < 1 ? 'under 1%' : pc(v));

/** What the typical one of each type did in 2026, with one aside. */
function portrait(s: TypesSpec, k: Key): { stat: string; what: string; usual: string; aside: string } {
  const t = of(s, k), a = s.all;
  switch (k) {
    case 'explorer': return { stat: `${t.brands} brands`, what: 'in one year', usual: `${a.brands}`, aside: 'The shelf is fine. Stop asking about the shelf.' };
    case 'weekender': return { stat: pc(t.weekend), what: 'of puzzles on a weekend', usual: pc(a.weekend), aside: 'Monday to Friday is the loading screen.' };
    case 'no_peeking': return { stat: pc(t.unboxed), what: 'without the box picture', usual: under1(a.unboxed), aside: 'The rest of us need that picture.' };
    case 'event_regular': return { stat: pc(t.event), what: 'of puzzles at an event', usual: under1(a.event), aside: 'Yes, they packed the sorting trays.' };
    case 'zen': return { stat: pc(t.noClock), what: 'without a clock', usual: under1(a.noClock), aside: 'How long did it take? One pot of tea.' };
    case 'steady': return { stat: `${t.months} of 12`, what: 'months with a puzzle', usual: `${a.months}`, aside: 'Even the busy ones.' };
    case 'team_player': return { stat: pc(t.group), what: 'in a pair or team', usual: pc(a.group), aside: 'Will share the table. Not the edge pieces.' };
    case 'marathoner': return { stat: pc(t.big), what: 'with 1000+ pieces', usual: pc(a.big), aside: '“Just the sky, then bed.” Famous last words.' };
  }
}
const FIRST: Key[] = ['explorer', 'weekender', 'no_peeking', 'event_regular'], SECOND: Key[] = ['zen', 'steady', 'team_player', 'marathoner'];

// ---------------------------------------------------------------- slides
export function typesSlides(v: Variant, s: TypesSpec): string[] {
  const N = 8;
  const ctx = (i: number): SlideCtx => ({ v, post: POST, slide: i, of: N });

  const cover = () => {
    const x = ctx(1), topG = GROUNDS[v.ground(slotOf(x, 'cover'))], baseG = GROUNDS[v.posterBase ?? 'navyDeep'];
    const textBottom = FEED.contentTop + 200 + 40, seam = textBottom + 60 + seamReach().up;
    const head = `<div style="${groundVars(topG)}" data-qa-bg="${topG.bg}">
        <h1 class="h-title" style="top:${FEED.contentTop}px; width:${CW}px; font-size:86px; line-height:1.04">8 kinds of puzzlers. Which one are you?</h1>
        <p class="h-dek h-abs" style="top:${FEED.contentTop + 200}px; width:${CW - 20}px; font-size:33px">Puzzled 2026 sorted ${fmtInt(s.total)} of you by your puzzling habits.</p></div>`;
    const under = `<svg class="h-poster-top" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true"><path d="${posterTopPath(seam)}" fill="${topG.bg}"/></svg>${head}`;
    const cell = CW / 4, top = seam + seamReach().down + 34;
    const order: Key[] = ['explorer', 'team_player', 'zen', 'steady', 'weekender', 'no_peeking', 'marathoner', 'event_regular'];
    const draw = (p: Piece) => `<path d="${p.d}" fill="${fillOf(p)}" stroke="#222a38" stroke-width="4" stroke-linejoin="round"/>`;
    const { jig, fits } = roomiestCut({ cols: 4, rows: 2, width: CW, height: cell * 2, x: X0, y: top, tabSize: 0.19 }, j => j.pieces, order.map(hull), 140, cell * GAP);
    const last = jig.pieces.length - 1;
    const art = svg(jig.pieces.filter((_, i) => i !== last).map(draw).join(''))
      + fits.map((f, i) => (i === last ? '' : fitted(order[i], f))).join('');
    const lp = jig.pieces[last], lf = fits[last];
    const lifted = `<div style="position:absolute; left:0; top:0; width:${W}px; height:${FEED_H}px; transform-origin:${f1(lf.x)}px ${f1(lf.y)}px; transform:translate(16px, 18px) rotate(8deg); filter:drop-shadow(0 18px 18px rgba(8,11,18,.6))">${svg(draw(lp))}${fitted(order[last], lf)}</div>`;
    return frame({ ground: baseG.key, kicker: KICKER, idx: [1, N], device: v.device, body: art + lifted, src: `Data: myspeedpuzzling.com · ${s.asOf}`, under, noRule: true, headGround: topG.key });
  };

  const split = () => {
    const cell = 94, top = 384, BX = 590, BW = 290, max = s.types[0].n, last = s.types.length - 1;
    const bars = s.types.map((t, i) => `<rect x="${BX}" y="${top + i * cell + 28}" width="${f1((t.n / max) * BW)}" height="38" fill="${i === last ? 'var(--c-hot)' : 'var(--c-base)'}"/>`).join('');
    const html = s.types.map((t, i) => {
      const y = top + i * cell;
      return at(X0 + 124, y + 8, 370, 34, TYPES[t.key].name.replace('The ', ''), '; font-weight:700; white-space:nowrap')
        + `<p class="h-abs" style="left:${X0 + 124}px; top:${y + 48}px; width:370px; font-size:30px; line-height:1.15; color:var(--g-soft); white-space:nowrap">${TYPES[t.key].habit}</p>`
        + at(BX + (t.n / max) * BW + 16, y + 24, 200, 38, pc(share(t.n, s.total)), `; font-weight:800; white-space:nowrap${i === last ? '; color:var(--c-hot)' : ''}`);
    }).join('');
    const m = of(s, 'marathoner');
    return slide(ctx(2), 'data', {
      kicker: KICKER, src: `${fmtInt(s.total)} puzzlers with 5+ puzzles in 2026 · data ${s.asOf}`, title: `Rarest of all: the Marathoner, 1 in ${Math.round(m.oneIn)}`,
      body: at(X0, 326, CW, 31, 'Your type is the habit where you stand out most.', '; color:var(--g-soft)') + svg(bars) + iconGrid(s.types.map(t => t.key), 1, X0, top, cell, 106) + html,
    }).html;
  };

  const portraits = (i: number, keys: Key[], title: string) => {
    const top = 284, gap = 20, cw = (CW - gap) / 2, ch = 436;
    const html = keys.map((k, j) => {
      const x = X0 + (j % 2) * (cw + gap), y = top + Math.floor(j / 2) * (ch + gap), p = portrait(s, k), w = cw - 48, name = TYPES[k].name.replace('The ', '');
      return `<div style="position:absolute; left:${f1(x)}px; top:${y}px; width:${f1(cw)}px; height:${ch}px; border-radius:22px; background:var(--g-band)"></div>
        <div data-qa-bg="#2e3747">${loosePiece(k, x + 81, y + 90, 110, j === 0 || j === 3 ? '#69b3fe' : '#4e54c8', 8)}
        ${at(x + 176, y + (name.includes(' ') ? 48 : 66), cw - 190, 35, name.replace(' ', '<br>'), '; font-weight:700; line-height:1.12')}
        ${at(x + 26, y + 174, w, 66, p.stat, '; font-weight:800; line-height:1.05; color:var(--c-hot); white-space:nowrap')}
        ${at(x + 26, y + 248, w, 32, p.what, '; font-weight:700; white-space:nowrap')}
        ${at(x + 26, y + 290, w, 30, `Typical puzzler: ${p.usual}`, '; color:var(--g-accent); font-weight:600; white-space:nowrap')}
        ${at(x + 26, y + 344, w, 30, p.aside, '; color:var(--g-soft)')}</div>`;
    }).join('');
    return slide(ctx(i), 'data', { kicker: KICKER, src: `Typical = the median, 2026 so far · data ${s.asOf}`, title, titleSize: 's', body: html }).html;
  };

  const metronome = () => {
    const t = of(s, 'steady'), a = Math.round(share(t.n, s.total)), b = Math.round(share(t.solves, s.totalSolves)), size = 420, top = 470, RX = X1 - size;
    const grid = (x: number, hotN: number, seed: number) => generateJigsaw({ cols: 10, rows: 10, width: size, height: size, x, y: top, seed, tabSize: 0.24 }).pieces
      .map((p, i) => `<path d="${p.d}" fill="${i >= 100 - hotN ? 'var(--c-hot)' : 'var(--c-base)'}" stroke="var(--g-bg)" stroke-width="3" stroke-linejoin="round"/>`).join('');
    return slide(ctx(5), 'data', {
      kicker: KICKER, src: s.src, title: `Metronomes: 1 in ${Math.round(t.oneIn)} puzzlers, over 1 in 4 puzzles`,
      body: at(X0, 352, CW, 32, 'They just keep showing up, month after month.') + svg(grid(X0, a, 21) + grid(RX, b, 22))
        + at(X0, 415, size, 34, `${hot(`${a}%`)} of puzzlers`, '; font-weight:700') + at(RX, 415, size, 34, `${hot(`${b}%`)} of puzzles finished`, '; font-weight:700')
        + loosePiece('steady', X0 + 76, 1000, 118, '#69b3fe')
        + at(X0 + 170, 936, CW - 170, 38, `A typical Metronome: ${hot(`${t.medianSolves} puzzles`)} in 2026 so far. A typical puzzler: ${s.medianSolves}.`, '; font-weight:700')
        + small(1100, `${fmtInt(s.total)} puzzlers with 5+ puzzles in 2026. A pair or team puzzle counts for each of its puzzlers. 1 piece = 1%.`),
    }).html;
  };

  const speed = () => {
    const rows = [...s.types].sort((a, b) => a.med500 - b.med500), [m, second] = rows, pack = rows.slice(2);
    if (m.key !== 'steady' || pack[0].med500 - second.med500 < 5) throw new Error('puzzler-types: the speed slide assumes Metronomes first, one more, then a clear gap');
    const lo = 62, hi = 86, AX0 = X0 + 20, AX1 = X1 - 20, axis = 850, xOf = (v: number) => AX0 + ((v - lo) / (hi - lo)) * (AX1 - AX0);
    const p0 = xOf(pack[0].med500), p1 = xOf(pack.at(-1)!.med500), mid = (p0 + p1) / 2, cell = 112, mx = xOf(m.med500), sx = xOf(second.med500);
    const line = `<line x1="${AX0}" x2="${AX1}" y1="${axis}" y2="${axis}" stroke="var(--c-context)" stroke-width="4"/>`
      + [65, 70, 75, 80, 85].map(v => `<line x1="${f1(xOf(v))}" x2="${f1(xOf(v))}" y1="${axis}" y2="${axis + 14}" stroke="var(--c-context)" stroke-width="4"/>`).join('')
      + `<line x1="${f1(mx)}" x2="${f1(mx)}" y1="520" y2="${axis}" stroke="var(--c-hot)" stroke-width="5"/><circle cx="${f1(mx)}" cy="${axis}" r="13" fill="var(--c-hot)"/>`
      + `<line x1="${f1(sx)}" x2="${f1(sx)}" y1="740" y2="${axis}" stroke="var(--g-ink)" stroke-width="5"/><circle cx="${f1(sx)}" cy="${axis}" r="13" fill="var(--g-ink)"/>`
      + `<line x1="${f1(p0)}" x2="${f1(p1)}" y1="${axis}" y2="${axis}" stroke="var(--g-ink)" stroke-width="12"/>`
      + pack.map(t => `<circle cx="${f1(xOf(t.med500))}" cy="${axis}" r="11" fill="var(--g-ink)"/>`).join('');
    const ax = xOf(s.all.med500), avg = `<line x1="${f1(ax)}" x2="${f1(ax)}" y1="${axis - 46}" y2="${axis}" stroke="var(--c-cool)" stroke-width="4" stroke-dasharray="8 6"/>`;
    const ticks = [65, 70, 75, 80, 85].map(v => `<p class="h-abs" data-qa-small style="left:${f1(xOf(v) - 60)}px; top:${axis + 20}px; width:120px; text-align:center; font-size:26px; color:var(--g-soft)">${v}${v === 65 ? ' min' : ''}</p>`).join('');
    const min = (t: TypeRow) => `${Math.round(t.med500)}`;
    return slide(ctx(6), 'data', {
      kicker: KICKER, src: s.src, title: `Fastest median 500: the Metronomes, ${min(m)} min`,
      body: svg(line + avg) + ticks + `<p class="h-abs" style="left:${f1(ax - 190)}px; top:${axis - 88}px; width:200px; text-align:right; font-size:30px; line-height:1.1; color:var(--g-accent); font-weight:600">all of us: ${Math.round(s.all.med500)}</p>`
        + loosePiece('steady', mx, 450, 124, '#69b3fe') + at(mx + 92, 402, 280, 36, 'Metronome', '; font-weight:700') + at(mx + 92, 444, 280, 48, `${min(m)} min`, '; font-weight:800; color:var(--c-hot)')
        + loosePiece('event_regular', sx, 680, 104, '#4e54c8') + at(sx + 78, 626, 140, 32, 'Event<br>Regular', '; font-weight:700; line-height:1.1') + at(sx + 78, 700, 150, 36, `${min(second)} min`, '; font-weight:800')
        + iconGrid(pack.map(t => t.key), 3, mid - cell * 1.5 + 14, 536, cell)
        + at(mid - 180 + 14, 778, 360, 36, `${min(pack[0])}–${min(pack.at(-1)!)} min`, '; font-weight:800; text-align:center')
        + at(X0, 918, CW, 30, pack.map(t => `${TYPES[t.key].name.replace('The ', '')} ${min(t)}`).join(' · '), '; color:var(--g-soft)')
        + at(X0, 1010, CW, 36, `Our guess: ${m.medianSolves} puzzles in a year is good practice.`, '; font-weight:700')
        + small(1090, `Solo 500s in 2026, ${fmtInt(s.all.timed)} puzzlers with 3 or more. Each puzzler's median (best time per puzzle), then the median of the type.`),
    }).html;
  };

  const countries = () => {
    const [a, b, ...rest] = s.countries, cw = (CW - 20) / 2, hTop = 276, hh = 252, cell = 72, top = 594;
    const flagK = 0.86, flagHull: Hull = DISC.map(([u, w]) => [0.5 + (u - 0.5) * flagK, 0.5 + (w - 0.5) * flagK]);
    const hero = (c: CountryRow, x: number) => {
      const { jig, fits: [flag, type] } = roomiestCut({ cols: 2, rows: 1, width: 220, height: 108, x: x + 24, y: hTop + 24, tabSize: 0.16 }, j => j.pieces, [flagHull, hull('no_peeking')], 78, 108 * GAP), fpx = flag.px * flagK;
      return `<div style="position:absolute; left:${f1(x)}px; top:${hTop}px; width:${f1(cw)}px; height:${hh}px; border-radius:22px; background:var(--g-band)"></div>${svg(piecePath(jig.pieces[0], '#69b3fe', '#2e3747') + piecePath(jig.pieces[1], '#4e54c8', '#2e3747'))}
        <img src="${flagUrl(c.code)}" alt="" style="position:absolute; left:${f1(flag.x - fpx / 2)}px; top:${f1(flag.y - fpx / 2)}px; width:${f1(fpx)}px; height:${f1(fpx)}px">${fitted(c.key, type)}
        <div data-qa-bg="#2e3747">${at(x + 258, hTop + 44, cw - 270, 62, pc(c.pct), '; font-weight:800; color:var(--c-hot); line-height:1.05')}
        ${at(x + 24, hTop + 146, cw - 40, 33, `${COUNTRY[c.code]}: ${TYPES[c.key].plural}`, '; font-weight:700; white-space:nowrap')}
        ${at(x + 24, hTop + 192, cw - 40, 30, `vs ${pc(c.overall)} of all of us`, '; color:var(--g-soft); white-space:nowrap')}</div>`;
    };
    const html = rest.map((c, i) => {
      const y = top + i * cell;
      return `<img src="${flagUrl(c.code)}" alt="" style="position:absolute; left:${X0}px; top:${f1(y + 12)}px; width:48px; height:48px">`
        + at(X0 + 66, y + 15, 240, 33, COUNTRY[c.code] ?? c.code.toUpperCase(), '; font-weight:700; white-space:nowrap')
        + at(X0 + 402, y + 15, 280, 33, TYPES[c.key].plural, '; font-weight:700; white-space:nowrap')
        + at(X0 + 660, y + 9, 110, 42, pc(c.pct), '; font-weight:800; color:var(--c-hot); text-align:right; white-space:nowrap')
        + at(X0 + 790, y + 17, 100, 30, pc(c.overall), '; color:var(--g-soft); text-align:right; white-space:nowrap');
    }).join('');
    return slide(ctx(7), 'data', {
      kicker: KICKER, src: s.src, title: 'Does your country have a type?', titleSize: 's',
      body: hero(a, X0) + hero(b, X0 + cw + 20)
        + `<p class="h-abs" data-qa-small style="left:${X0 + 560}px; top:${top - 40}px; width:210px; font-size:26px; color:var(--g-soft); text-align:right">In country</p>
        <p class="h-abs" data-qa-small style="left:${X0 + 750}px; top:${top - 40}px; width:150px; font-size:26px; color:var(--g-soft); text-align:right">All of us</p>`
        + iconGrid(rest.map(c => c.key), 1, X0 + 300, top, cell, 82) + html
        + small(1114, `The type that stands out most against all of us. From ${fmtInt(Math.min(...s.countries.map(c => c.puzzlers)))} (${COUNTRY[[...s.countries].sort((x, y) => x.puzzlers - y.puzzlers)[0].code]}) to ${fmtInt(Math.max(...s.countries.map(c => c.puzzlers)))} puzzlers (USA). No clear lean yet: ${list(s.noLean)}.`),
    }).html;
  };

  const close = () => {
    const cell = 208, size = cell * 3, top = 300, left = (W - size) / 2;
    const order: Array<Key | 'you'> = ['explorer', 'weekender', 'no_peeking', 'event_regular', 'you', 'zen', 'steady', 'team_player', 'marathoner'];
    // "You?" is fitted like an icon: the box of the word (120 × 46 at 46 px), so it never runs into the side bites either.
    const word: Hull = [[0.03, 0.32], [0.97, 0.32], [0.97, 0.68], [0.03, 0.68]];
    const { jig, fits } = roomiestCut({ cols: 3, rows: 3, width: size, height: size, x: left, y: top, tabSize: 0.19 }, j => j.pieces, order.map(k => (k === 'you' ? word : hull(k))), 128, cell * GAP);
    const path = (p: Piece, fill: string) => `<path d="${p.d}" fill="${fill}" stroke="#222a38" stroke-width="4" stroke-linejoin="round"/>`;
    const art = svg(jig.pieces.map((p, i) => (order[i] === 'you' ? '' : path(p, fillOf(p)))).join(''))
      + fits.map((f, i) => (order[i] === 'you' ? '' : fitted(order[i] as Key, f))).join('');
    const you = jig.pieces[4], { x: ux, y: uy } = fits[4], cx = left + size / 2, cy = top + size / 2;
    const me = `<div style="position:absolute; left:0; top:0; width:${W}px; height:${FEED_H}px; transform-origin:${cx}px ${cy}px; transform:translate(0, -8px) rotate(-8deg); filter:drop-shadow(0 18px 18px rgba(8,11,18,.6))">${svg(path(you, '#ec726f'))}
      <p data-qa-bg="#ec726f" style="position:absolute; left:${f1(ux - 75)}px; top:${f1(uy - 27)}px; width:150px; text-align:center; font-size:46px; line-height:1.1; font-weight:800; color:#1d2433">You?</p></div>`;
    return slide(ctx(8), 'data', {
      kicker: KICKER, src: s.src, title: 'So, which one are you?', titleSize: 's',
      body: art + me + at(X0, 962, CW, 32, 'Find yours on myspeedpuzzling.com:', '; font-weight:600') + at(X0, 1004, CW, 42, hot('profile menu → Puzzled 2026'), '; font-weight:800')
        + at(X0, 1064, CW, 30, 'You get a type after 5 finished puzzles this year.', '; color:var(--g-soft)')
        + at(X0, 1120, CW, 36, 'Send this to your puzzle buddy and guess theirs.', '; font-weight:700'),
    }).html;
  };

  return [cover(), split(), portraits(3, FIRST, 'A typical 2026, type by type'), portraits(4, SECOND, 'Four more types, same year'), metronome(), speed(), countries(), close()];
}

export function typesAlt(s: TypesSpec): string[] {
  const t = of(s, 'steady'), lines = (ks: Key[]) => ks.map(k => { const p = portrait(s, k); return `${TYPES[k].name}: ${p.stat} ${p.what} (typical puzzler: ${p.usual}). ${p.aside}`; }).join(' ');
  return [
    `Cover: 8 kinds of puzzlers. Which one are you? Puzzled 2026 sorted ${fmtInt(s.total)} of you by your puzzling habits. Eight blue and indigo puzzle pieces, each with an icon: a price tag, three people, a lotus, a calendar, a sofa, a crossed-out eye, a mountain and a trophy. The last piece is lifted.`,
    `How common each type is among ${fmtInt(s.total)} puzzlers with 5 or more puzzles in 2026: ${s.types.map(x => `${TYPES[x.key].name} ${pc(share(x.n, s.total))} (${TYPES[x.key].habit})`).join(', ')}.`,
    `A typical year for the first four types. ${lines(FIRST)}`,
    `A typical year for the other four types. ${lines(SECOND)}`,
    `Metronomes are 1 in ${Math.round(t.oneIn)} puzzlers but finished more than 1 in 4 puzzles. Two puzzles of 100 pieces: ${Math.round(share(t.n, s.total))} coral pieces for their share of puzzlers, ${Math.round(share(t.solves, s.totalSolves))} for their share of puzzles finished. A typical Metronome finished ${t.medianSolves} puzzles in 2026 so far, a typical puzzler ${s.medianSolves}.`,
    `Median solo 500-piece time by type: ${[...s.types].sort((a, b) => a.med500 - b.med500).map(x => `${TYPES[x.key].name.replace('The ', '')} ${Math.round(x.med500)} min`).join(', ')}. Our guess: ${t.medianSolves} puzzles in a year is good practice.`,
    `The type that stands out most in each country, with its share there and among all of us: ${s.countries.map(c => `${COUNTRY[c.code]} ${TYPES[c.key].plural} ${pc(c.pct)} vs ${pc(c.overall)}`).join(', ')}. No clear lean yet: ${list(s.noLean)}.`,
    'So, which one are you? Nine puzzle pieces: eight with the type icons and a coral one in the middle that says "You?". Find yours on myspeedpuzzling.com: profile menu, Puzzled 2026. You get a type after 5 finished puzzles this year. Send this to your puzzle buddy and guess theirs.',
  ];
}

export function typesCaption(s: TypesSpec): string {
  const t = of(s, 'steady'), m = of(s, 'marathoner'), e = of(s, 'explorer'), c = (k: string) => s.countries.find(r => r.code === k)!;
  return [
    `There are 8 kinds of jigsaw puzzlers, and the rarest is the Marathoner: 1 in ${Math.round(m.oneIn)} 🧩`,
    '',
    `Puzzled 2026 gave ${fmtInt(s.total)} of you a puzzle personality, so we counted them all. The most common is the Explorer (${pc(share(e.n, s.total))}): a typical one has tried ${e.brands} brands this year.`,
    '',
    `Metronomes puzzle every month. They are ${pc(share(t.n, s.total))} of puzzlers, finished ${pc(share(t.solves, s.totalSolves))} of the puzzles and have the fastest median 500-piece time: ${Math.round(t.med500)} minutes. Our guess: ${t.medianSolves} puzzles in a year is good practice.`,
    '',
    `Countries lean too. ${pc(c('us').pct)} of puzzlers in the USA are Explorers, in Germany just ${pc(s.deExplorers)}. And ${pc(c('cz').pct)} in Czechia are No-Peekers, who skip the box picture more often than most.`,
    '',
    'Which one are you, and does it fit? Find yours in your profile menu → Puzzled 2026.',
    '',
    '#speedpuzzling #jigsawpuzzle #puzzlecommunity #puzzled2026',
  ].join('\n');
}
