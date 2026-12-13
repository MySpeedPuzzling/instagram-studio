// "8 kinds of puzzlers. Which one are you?" (owner picked 2026-12-13, two days after the Puzzled 2026 launch): the eight
// Puzzled personalities across the whole community, from `puzzled-personalities` and `puzzled-countries` (the app's own
// rule, PersonalityCalculator). Type icons = the app's badge icons (own work, assets/puzzled-types/).
//   1 cover      the eight icons on eight generator pieces, the last one just lifted;
//   2 split      how common each type is;
//   3–4 types    what a typical one looks like, four per slide;
//   5 metronome  few puzzlers, a lot of puzzles;
//   6 speed      median solo 500 per type (practice is our guess, never a claim);
//   7 countries  the type each country leans to (only clear leans, see LEAN);
//   8 close      the ninth piece is you + where to find your type.
import { query, type QueryResult } from '../data/db.ts';
import {
  CW, FEED, FEED_H, GROUNDS, W, X0, X1, f1, frame, groundVars, posterTopPath, seamReach, slide, slotOf,
  type SlideCtx, type Variant,
} from '../design/house.ts';
import { escapeHtml as h, fmtInt } from '../design/page.ts';
import { flagUrl } from '../design/svg.ts';
import { generateJigsaw, type Piece } from '../pieces/jigsaw.ts';

export const POST = 'fun-types';
const KICKER = 'Puzzled 2026 · The eight types';

type Key = 'explorer' | 'weekender' | 'no_peeking' | 'event_regular' | 'zen' | 'steady' | 'team_player' | 'marathoner';
/** Names as in the app (translations puzzled.personality.*); `habit` = what the type is picked by, in a few words. */
const TYPES: Record<Key, { name: string; plural: string; habit: string }> = {
  explorer: { name: 'The Explorer', plural: 'Explorers', habit: 'tries brand after brand' },
  weekender: { name: 'The Weekend Puzzler', plural: 'Weekend Puzzlers', habit: 'Saturdays and Sundays' },
  no_peeking: { name: 'The No-Peeker', plural: 'No-Peekers', habit: 'skips the box picture' },
  event_regular: { name: 'The Event Regular', plural: 'Event Regulars', habit: 'where puzzlers meet' },
  zen: { name: 'The Zen Puzzler', plural: 'Zen Puzzlers', habit: 'no clock needed' },
  steady: { name: 'The Metronome', plural: 'Metronomes', habit: 'month after month' },
  team_player: { name: 'The Team Player', plural: 'Team Players', habit: 'better together' },
  marathoner: { name: 'The Marathoner', plural: 'Marathoners', habit: 'goes for the big ones' },
};
const KEYS = Object.keys(TYPES) as Key[];
const COUNTRY: Record<string, string> = { us: 'USA', cz: 'Czechia', se: 'Sweden', nl: 'Netherlands', fi: 'Finland', dk: 'Denmark', au: 'Australia', de: 'Germany', ca: 'Canada', fr: 'France', gb: 'UK' };

export interface TypeRow { key: Key; n: number; oneIn: number; solves: number; medianSolves: number; brands: number; months: number; med500: number; timed: number; weekend: number; event: number; unboxed: number; group: number; noClock: number; big: number }
export interface CountryRow { code: string; puzzlers: number; key: Key; n: number; pct: number; overall: number }
export interface TypesSpec { total: number; totalSolves: number; medianSolves: number; types: TypeRow[]; countries: CountryRow[]; dayOfYear: number; asOf: string; src: string }

/** A country's lean is shown only when it is clear: at least 1.3× the community's share and 2.5 standard errors over it. */
const LEAN = { lift: 1.3, z: 2.5 };

export function buildTypesSpec(o: { fresh: boolean }): { spec: TypesSpec; facts: Record<string, QueryResult> } {
  const facts = { 'puzzled-personalities': query('puzzled-personalities', { fresh: o.fresh }), 'puzzled-countries': query('puzzled-countries', { fresh: o.fresh }) };
  const rows = facts['puzzled-personalities'].rows, all = rows.find(r => r.kind === 'all');
  if (!all) throw new Error('puzzled-personalities: no "all" row');
  const total = +all.puzzlers;
  const types = KEYS.map((key): TypeRow => {
    const r = rows.find(x => x.kind === key);
    if (!r) throw new Error(`puzzled-personalities: no ${key}`);
    if (+r.timed_500_puzzlers < 100) throw new Error(`puzzled-personalities: thin 500 median for ${key}`);
    return {
      key, n: +r.puzzlers, oneIn: total / +r.puzzlers, solves: +r.solves, medianSolves: Math.round(+r.median_solves), brands: Math.round(+r.median_brands), months: Math.round(+r.median_months),
      med500: +r.median_500_min, timed: +r.timed_500_puzzlers, weekend: +r.weekend_pct, event: +r.event_pct, unboxed: +r.unboxed_pct, group: +r.group_pct, noClock: +r.no_clock_pct, big: +r.big_pct,
    };
  }).sort((a, b) => b.n - a.n);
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
  return { facts, spec: { total, totalSolves: +all.solves, medianSolves: Math.round(+all.median_solves), types, countries: [...best.values()].sort((a, b) => b.pct - a.pct), dayOfYear, asOf, src: `Data: myspeedpuzzling.com · ${asOf}` } };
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
const everyDays = (s: TypesSpec) => Math.round(s.dayOfYear / of(s, 'steady').medianSolves);

/** What the typical one of each type did in 2026, with one aside. */
function portrait(s: TypesSpec, k: Key): { stat: string; what: string; aside: string } {
  const t = of(s, k);
  switch (k) {
    case 'explorer': return { stat: `${t.brands} brands`, what: 'in one year', aside: 'The shelf is fine. Stop asking about the shelf.' };
    case 'weekender': return { stat: pc(t.weekend), what: 'of puzzles on a Saturday or Sunday', aside: 'Monday to Friday is the loading screen.' };
    case 'no_peeking': return { stat: pc(t.unboxed), what: 'of puzzles without looking at the box', aside: 'Most puzzlers never do it. Box? What box?' };
    case 'event_regular': return { stat: pc(t.event), what: 'of puzzles at an event', aside: 'Yes, they packed the sorting trays.' };
    case 'zen': return { stat: pc(t.noClock), what: 'of puzzles without a clock', aside: 'How long did it take? One pot of tea.' };
    case 'steady': return { stat: `${t.medianSolves} puzzles`, what: `about one every ${everyDays(s)} days`, aside: 'Every single month. Even the busy ones.' };
    case 'team_player': return { stat: pc(t.group), what: 'of puzzles in a pair or team', aside: 'Will share the table. Not the edge pieces.' };
    case 'marathoner': return { stat: pc(t.big), what: 'of puzzles with 1000 pieces or more', aside: '“I’ll just finish the sky.” It was 9 pm.' };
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
        <p class="h-dek h-abs" style="top:${FEED.contentTop + 200}px; width:${CW - 20}px; font-size:33px">We sorted ${fmtInt(s.total)} of you by how you puzzled in 2026.</p></div>`;
    const under = `<svg class="h-poster-top" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true"><path d="${posterTopPath(seam)}" fill="${topG.bg}"/></svg>${head}`;
    const cell = CW / 4, top = seam + seamReach().down + 34;
    const jig = generateJigsaw({ cols: 4, rows: 2, width: CW, height: cell * 2, x: X0, y: top, seed: 12, tabSize: 0.22 });
    const order: Key[] = ['explorer', 'team_player', 'zen', 'steady', 'weekender', 'no_peeking', 'marathoner', 'event_regular'];
    const draw = (p: Piece) => `<path d="${p.d}" fill="${fillOf(p)}" stroke="#222a38" stroke-width="4" stroke-linejoin="round"/>`;
    const last = jig.pieces.length - 1, px = 138;
    const spot = (p: Piece) => [X0 + p.col * cell + (cell - px) / 2, top + p.row * cell + (cell - px) / 2] as const;
    const art = svg(jig.pieces.filter((_, i) => i !== last).map(draw).join(''))
      + jig.pieces.map((p, i) => (i === last ? '' : icon(order[i], ...spot(p), px))).join('');
    const lp = jig.pieces[last], [lx, ly] = spot(lp);
    const lifted = `<div style="position:absolute; left:0; top:0; width:${W}px; height:${FEED_H}px; transform-origin:${f1(lx + px / 2)}px ${f1(ly + px / 2)}px; transform:translate(16px, 26px) rotate(8deg); filter:drop-shadow(0 18px 18px rgba(8,11,18,.6))">${svg(draw(lp))}${icon(order[last], lx, ly, px)}</div>`;
    return frame({ ground: baseG.key, kicker: KICKER, idx: [1, N], device: v.device, body: art + lifted, src: `Data: myspeedpuzzling.com · ${s.asOf}`, under, noRule: true, headGround: topG.key });
  };

  const split = () => {
    const top = 352, rh = 99, BX = 570, BW = 290, max = s.types[0].n;
    const bars = s.types.map((t, i) => `<rect x="${BX}" y="${top + i * rh + 24}" width="${f1((t.n / max) * BW)}" height="36" fill="${i === s.types.length - 1 ? 'var(--c-hot)' : 'var(--c-base)'}"/>`).join('');
    const html = s.types.map((t, i) => {
      const y = top + i * rh, low = i === s.types.length - 1;
      return icon(t.key, X0 - 4, y - 2, 86) + at(X0 + 100, y, 370, 34, TYPES[t.key].name.replace('The ', ''), '; font-weight:700; white-space:nowrap')
        + `<p class="h-abs" style="left:${X0 + 100}px; top:${y + 42}px; width:380px; font-size:30px; color:var(--g-soft); white-space:nowrap">${TYPES[t.key].habit}</p>`
        + at(BX + (t.n / max) * BW + 18, y + 18, 200, 38, pc(share(t.n, s.total)), `; font-weight:800; white-space:nowrap${low ? '; color:var(--c-hot)' : ''}`);
    }).join('');
    return slide(ctx(2), 'data', {
      kicker: KICKER, src: s.src, title: 'Most common: the Explorer. Rarest: the Marathoner.',
      body: svg(bars) + html + small(1150, `${fmtInt(s.total)} puzzlers with 5+ puzzles in 2026. Type = the habit you stand out in most.`),
    }).html;
  };

  const portraits = (i: number, keys: Key[], title: string) => {
    const top = 300, gap = 24, cw = (CW - gap) / 2, ch = 408;
    const html = keys.map((k, j) => {
      const x = X0 + (j % 2) * (cw + gap), y = top + Math.floor(j / 2) * (ch + gap), p = portrait(s, k), w = cw - 56;
      return `<div style="position:absolute; left:${f1(x)}px; top:${y}px; width:${f1(cw)}px; height:${ch}px; border-radius:22px; background:var(--g-band)"></div>
        <div data-qa-bg="#2e3747">${icon(k, x + 22, y + 20, 104)}
        ${at(x + 138, y + 46, cw - 156, 32, TYPES[k].name.replace('The ', ''), '; font-weight:700')}
        ${at(x + 28, y + 138, w, 62, p.stat, '; font-weight:800; line-height:1.05; color:var(--c-hot); white-space:nowrap')}
        ${at(x + 28, y + 210, w, 30, p.what, '; font-weight:600')}
        ${at(x + 28, y + 304, w + 14, 30, p.aside, '; color:var(--g-soft)')}</div>`;
    }).join('');
    return slide(ctx(i), 'data', { kicker: KICKER, src: `Typical = the median of each type, 2026 so far · data ${s.asOf}`, title, titleSize: 's', body: html }).html;
  };

  const metronome = () => {
    const t = of(s, 'steady'), a = Math.round(share(t.n, s.total)), b = Math.round(share(t.solves, s.totalSolves)), size = 420, top = 470, RX = X1 - size;
    const grid = (x: number, hotN: number, seed: number) => generateJigsaw({ cols: 10, rows: 10, width: size, height: size, x, y: top, seed, tabSize: 0.24 }).pieces
      .map((p, i) => `<path d="${p.d}" fill="${i >= 100 - hotN ? 'var(--c-hot)' : 'var(--c-base)'}" stroke="var(--g-bg)" stroke-width="3" stroke-linejoin="round"/>`).join('');
    return slide(ctx(5), 'data', {
      kicker: KICKER, src: s.src, title: `1 in ${Math.round(t.oneIn)} puzzlers. More than 1 in 4 puzzles.`,
      body: at(X0, 352, CW, 32, 'That’s the Metronomes. They just keep showing up.') + svg(grid(X0, a, 21) + grid(RX, b, 22))
        + at(X0, 415, size, 34, `${hot(`${a}%`)} of puzzlers`, '; font-weight:700') + at(RX, 415, size, 34, `${hot(`${b}%`)} of puzzles finished`, '; font-weight:700')
        + icon('steady', X0 - 6, 926, 150)
        + at(X0 + 170, 936, CW - 170, 38, `A typical Metronome: ${hot(`${t.medianSolves} puzzles`)} in 2026 so far. A typical puzzler: ${s.medianSolves}.`, '; font-weight:700')
        + small(1100, `${fmtInt(s.total)} puzzlers with 5+ puzzles in 2026. A pair or team puzzle counts for each of its puzzlers. 1 piece = 1%.`),
    }).html;
  };

  const speed = () => {
    const rows = [...s.types].sort((a, b) => a.med500 - b.med500), top = 350, rh = 82, BX = X0 + 420, BW = X1 - BX - 146, max = rows.at(-1)!.med500;
    const bars = rows.map((t, i) => `<rect x="${BX}" y="${top + i * rh + 12}" width="${f1((t.med500 / max) * BW)}" height="42" fill="${i === 0 ? 'var(--c-hot)' : 'var(--c-base)'}"/>`).join('');
    const html = rows.map((t, i) => icon(t.key, X0 - 4, top + i * rh, 66) + at(X0 + 78, top + i * rh + 12, 340, 32, TYPES[t.key].name.replace('The ', ''), '; font-weight:700; white-space:nowrap')
      + at(BX + (t.med500 / max) * BW + 14, top + i * rh + 10, 130, 36, `${Math.round(t.med500)} min`, `; font-weight:800; white-space:nowrap${i === 0 ? '; color:var(--c-hot)' : ''}`)).join('');
    return slide(ctx(6), 'data', {
      kicker: KICKER, src: s.src, title: 'Median 500-piece time: the Metronomes again',
      body: svg(bars) + html + at(X0, top + 8 * rh + 18, CW, 36, `Our guess: practice. And the Zen Puzzlers only start the clock when they feel like it.`, '; font-weight:700')
        + small(1126, `Solo 500s in 2026, each puzzle's best time. Each puzzler's median, then the median of the type.`),
    }).html;
  };

  const countries = () => {
    const top = 352, rows = s.countries, rh = Math.min(92, 760 / rows.length);
    const html = rows.map((c, i) => {
      const y = top + i * rh;
      return `<img src="${flagUrl(c.code)}" alt="" style="position:absolute; left:${X0}px; top:${f1(y + 8)}px; width:56px; height:56px">`
        + at(X0 + 76, y + 2, 240, 34, COUNTRY[c.code] ?? c.code.toUpperCase(), '; font-weight:700; white-space:nowrap')
        + `<p class="h-abs" data-qa-small style="left:${X0 + 76}px; top:${f1(y + 42)}px; width:240px; font-size:24px; color:var(--g-soft); white-space:nowrap">${fmtInt(c.puzzlers)} puzzlers</p>`
        + icon(c.key, X0 + 316, y, 72) + at(X0 + 402, y + 15, 280, 34, TYPES[c.key].plural, '; font-weight:700; white-space:nowrap')
        + at(X0 + 676, y + 8, 110, 46, pc(c.pct), '; font-weight:800; color:var(--c-hot); text-align:right; white-space:nowrap')
        + at(X0 + 798, y + 18, 100, 30, pc(c.overall), '; color:var(--g-soft); text-align:right; white-space:nowrap');
    }).join('');
    return slide(ctx(7), 'data', {
      kicker: KICKER, src: s.src, title: 'Does your country have a type?', titleSize: 's',
      body: `<p class="h-abs" data-qa-small style="left:${X0 + 626}px; top:${top - 46}px; width:160px; font-size:26px; color:var(--g-soft); text-align:right">There</p>
        <p class="h-abs" data-qa-small style="left:${X0 + 786}px; top:${top - 46}px; width:112px; font-size:26px; color:var(--g-soft); text-align:right">All of us</p>` + html
        + small(1126, 'The type each country leans to most. Countries with 100+ puzzlers who have a type; the UK and France are a healthy mix.'),
    }).html;
  };

  const close = () => {
    const cell = 208, size = cell * 3, top = 300, left = (W - size) / 2;
    const jig = generateJigsaw({ cols: 3, rows: 3, width: size, height: size, x: left, y: top, seed: 8, tabSize: 0.2 });
    const order: Array<Key | 'you'> = ['explorer', 'weekender', 'no_peeking', 'event_regular', 'you', 'zen', 'steady', 'team_player', 'marathoner'];
    const path = (p: Piece, fill: string) => `<path d="${p.d}" fill="${fill}" stroke="#222a38" stroke-width="4" stroke-linejoin="round"/>`;
    const art = svg(jig.pieces.map((p, i) => (order[i] === 'you' ? '' : path(p, fillOf(p)))).join(''))
      + jig.pieces.map((p, i) => (order[i] === 'you' ? '' : icon(order[i] as Key, left + p.col * cell + (cell - 124) / 2, top + p.row * cell + (cell - 124) / 2, 124))).join('');
    const you = jig.pieces[4], cx = left + size / 2, cy = top + size / 2;
    const me = `<div style="position:absolute; left:0; top:0; width:${W}px; height:${FEED_H}px; transform-origin:${cx}px ${cy}px; transform:translate(6px, -10px) rotate(-8deg) scale(1.08); filter:drop-shadow(0 18px 18px rgba(8,11,18,.6))">${svg(path(you, '#ec726f'))}
      <p data-qa-bg="#ec726f" style="position:absolute; left:${cx - 62}px; top:${cy - 14}px; width:150px; text-align:center; font-size:50px; line-height:1.1; font-weight:800; color:#1d2433">You?</p></div>`;
    return slide(ctx(8), 'data', {
      kicker: KICKER, src: s.src, title: 'Which one are you?', titleSize: 's',
      body: art + me + at(X0, 972, CW, 38, `Find yours: ${hot('profile menu → Puzzled 2026')}`, '; font-weight:700')
        + at(X0, 1032, CW, 32, 'You get a type after 5 finished puzzles this year.', '; color:var(--g-soft)')
        + at(X0, 1096, CW, 36, 'Send this to your puzzle buddy and guess theirs.', '; font-weight:700'),
    }).html;
  };

  return [cover(), split(), portraits(3, FIRST, 'A typical year for…'), portraits(4, SECOND, '…and for the other four'), metronome(), speed(), countries(), close()];
}

export function typesAlt(s: TypesSpec): string[] {
  const t = of(s, 'steady'), list = (ks: Key[]) => ks.map(k => { const p = portrait(s, k); return `${TYPES[k].name}: ${p.stat} ${p.what}. ${p.aside}`; }).join(' ');
  return [
    `Cover: 8 kinds of puzzlers. Which one are you? We sorted ${fmtInt(s.total)} of you by how you puzzled in 2026. Eight blue and indigo puzzle pieces, each with an icon: a price tag, three people, a lotus, a calendar, a sofa, a crossed-out eye, a mountain and a trophy. The last piece is lifted.`,
    `How common each type is among ${fmtInt(s.total)} puzzlers with 5 or more puzzles in 2026: ${s.types.map(x => `${TYPES[x.key].name} ${pc(share(x.n, s.total))} (${TYPES[x.key].habit})`).join(', ')}.`,
    `A typical year for the first four types. ${list(FIRST)}`,
    `A typical year for the other four types. ${list(SECOND)}`,
    `Metronomes are 1 in ${Math.round(t.oneIn)} puzzlers but finished more than 1 in 4 puzzles. Two puzzles of 100 pieces: ${Math.round(share(t.n, s.total))} coral pieces for their share of puzzlers, ${Math.round(share(t.solves, s.totalSolves))} for their share of puzzles finished. A typical Metronome finished ${t.medianSolves} puzzles in 2026 so far, a typical puzzler ${s.medianSolves}.`,
    `Median solo 500-piece time by type: ${[...s.types].sort((a, b) => a.med500 - b.med500).map(x => `${TYPES[x.key].name.replace('The ', '')} ${Math.round(x.med500)} min`).join(', ')}. Our guess: practice.`,
    `The type each country leans to, with its share there and among all of us: ${s.countries.map(c => `${COUNTRY[c.code]} ${TYPES[c.key].plural} ${pc(c.pct)} vs ${pc(c.overall)}`).join(', ')}. The UK and France are a healthy mix.`,
    'Which one are you? Nine puzzle pieces: eight with the type icons and a coral one in the middle that says "You?". Find your type in your profile menu, Puzzled 2026. You get a type after 5 finished puzzles this year. Send this to your puzzle buddy and guess theirs.',
  ];
}

export function typesCaption(s: TypesSpec): string {
  const t = of(s, 'steady'), m = of(s, 'marathoner'), e = of(s, 'explorer'), c = (k: string) => s.countries.find(r => r.code === k)!;
  return [
    `There are 8 kinds of jigsaw puzzlers, and the rarest is the Marathoner: 1 in ${Math.round(m.oneIn)} 🧩`,
    '',
    `Puzzled 2026 gave ${fmtInt(s.total)} of you a puzzle personality, so we counted them all. The most common is the Explorer, 1 in ${Math.round(e.oneIn)}: a typical one has tried ${e.brands} brands this year.`,
    '',
    `Metronomes puzzle every month. They are ${pc(share(t.n, s.total))} of puzzlers, finished ${pc(share(t.solves, s.totalSolves))} of the puzzles and have the fastest median 500-piece time: ${Math.round(t.med500)} minutes. Our guess is practice.`,
    '',
    `Countries lean too. ${pc(c('us').pct)} of puzzlers in the USA are Explorers, and ${pc(c('cz').pct)} in Czechia are No-Peekers, who puzzle without looking at the box.`,
    '',
    'Which one are you, and does it fit? Find yours in your profile menu → Puzzled 2026.',
    '',
    '#speedpuzzling #jigsawpuzzle #puzzlecommunity #puzzled2026',
  ].join('\n');
}
