// "Piece Cruncher clubs" (funny fact, brainstorm C4; drafted 2026-11-29 for the owner's quick review): how many puzzlers
// have placed 10k / 100k / 500k / 1M / 2M pieces, the tiers of the app's Piece Cruncher badge (`piece-clubs`, same rule
// as GetPlayerStatsSnapshot::totalPiecesSolved, validated against the badge table). Code-only art, no AI, no box images.
// Coral poster first (funny facts), H1 navy boards after.
//   1 cover     "One of you has placed 2 405 619 pieces." + a staircase of generator pieces, one step per club;
//   2 clubs     the five clubs: holders, and what each threshold is in 500-piece puzzles;
//   3 marathon  the top count laid edge to edge (1.87 cm per 500-size piece) vs a marathon;
//   4 typical   the median puzzler's count and the way to the first club;
//   5 close     so close it hurts: puzzlers less than one 1000 short of the next club;
//   6 ask       which club are you in? + the specific send line.
import { query, type QueryResult } from '../data/db.ts';
import {
  CW, FEED, FEED_H, GROUNDS, W, X0, X1, f1, frame, groundVars, heroFit, posterTopPath, seamReach, slide, slotOf,
  type SlideCtx, type Variant,
} from '../design/house.ts';
import { escapeHtml as h, fmtInt } from '../design/page.ts';
import { generateJigsaw } from '../pieces/jigsaw.ts';
import { PIECE_CM } from './reel-300m.ts';

export const POST = 'fun-pieces'; // funny fact: coral poster (standing feedback, poster colour by type)
const KICKER = 'Did you know? · Piece Cruncher clubs';
const MARATHON_KM = 42.195;

export interface Club { at: number; short: string; holders: number }
export interface ClubSpec {
  puzzlers: number; clubs: Club[]; max: number; median: number; medianSolves: number;
  near10k: number; near100k: number; bestBelow1m: number;
  asOf: string; src: string;
}

export function buildClubSpec(o: { fresh: boolean }): { spec: ClubSpec; facts: Record<string, QueryResult> } {
  const facts = { 'piece-clubs': query('piece-clubs', { fresh: o.fresh }) };
  const r = facts['piece-clubs'].rows[0];
  if (!r) throw new Error('piece-clubs: no row');
  const clubs: Club[] = [
    { at: 10_000, short: '10k', holders: +r.club_10k }, { at: 100_000, short: '100k', holders: +r.club_100k },
    { at: 500_000, short: '500k', holders: +r.club_500k }, { at: 1_000_000, short: '1M', holders: +r.club_1m },
    { at: 2_000_000, short: '2M', holders: +r.club_2m },
  ];
  if (clubs.some(c => !(c.holders > 0))) throw new Error('piece-clubs: an empty club (the post assumes every tier has a holder)');
  const asOf = new Date(facts['piece-clubs'].queried_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Prague' });
  return {
    facts,
    spec: {
      puzzlers: +r.puzzlers, clubs, max: +r.max_pieces, median: Math.round(+r.median_pieces), medianSolves: Math.round(+r.median_solves),
      near10k: +r.near_10k, near100k: +r.near_100k, bestBelow1m: +r.best_below_1m,
      asOf, src: `Data: myspeedpuzzling.com · ${asOf}`,
    },
  };
}

// ---------------------------------------------------------------- helpers
const km = (pieces: number) => (pieces * PIECE_CM) / 100_000;
const fives = (pieces: number) => Math.floor(pieces / 500);
const pct = (a: number, b: number) => Math.round((100 * a) / b);
const svg = (inner: string) => `<svg style="position:absolute; left:0; top:0" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true">${inner}</svg>`;
const P = (top: number, size: number, inner: string, extra = '') =>
  `<p class="h-abs" style="top:${top}px; width:${CW}px; font-size:${size}px; line-height:1.22; color:var(--g-ink)${extra}">${inner}</p>`;
const small = (top: number, inner: string) => `<p class="h-abs" data-qa-small style="top:${top}px; width:${CW}px; font-size:24px; line-height:1.35; color:var(--g-soft)">${inner}</p>`;
const at = (left: number, top: number, width: number, size: number, inner: string, extra = '') =>
  `<p class="h-abs" style="left:${f1(left)}px; top:${f1(top)}px; width:${f1(width)}px; font-size:${size}px; line-height:1.15; color:var(--g-ink)${extra}">${inner}</p>`;
const pieceFill = (p: { d: string }, fill: string, stroke = 'var(--g-bg)') => `<path d="${p.d}" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`;

/** A bar made of one row of generator pieces, the first `hot` of them coral. */
function pieceBar(x: number, y: number, w: number, hgt: number, n: number, hot: number, seed: number) {
  const jig = generateJigsaw({ cols: n, rows: 1, width: w, height: hgt, x, y, seed, tabSize: 0.24 });
  return jig.pieces.map(p => pieceFill(p, p.col < hot ? 'var(--c-hot)' : 'var(--c-base)')).join('');
}

// ---------------------------------------------------------------- slides
export function clubSlides(v: Variant, s: ClubSpec): string[] {
  const order = ['cover', 'clubs', 'marathon', 'typical', 'close', 'ask'] as const;
  const ctx = (k: typeof order[number]): SlideCtx => ({ v, post: POST, slide: order.indexOf(k) + 1, of: order.length });

  const cover = () => {
    const x = ctx('cover');
    const topG = GROUNDS[v.ground(slotOf(x, 'cover'))], baseG = GROUNDS[v.posterBase ?? 'navyDeep'];
    const dek = 'We counted every piece logged on MySpeedPuzzling. Solo, pairs and teams. Meet the Piece Cruncher clubs.';
    const textBottom = FEED.contentTop + 172 + 2 * 40;
    const seam = textBottom + 60 + seamReach().up;
    const head = `<div style="${groundVars(topG)}" data-qa-bg="${topG.bg}">
        <h1 class="h-title" style="top:${FEED.contentTop}px; width:${CW}px; font-size:72px; line-height:1.04">One of you has placed ${fmtInt(s.max)} pieces.</h1>
        <p class="h-dek h-abs" style="top:${FEED.contentTop + 172}px; width:${CW - 20}px; font-size:31px">${h(dek)}</p></div>`;
    const under = `<svg class="h-poster-top" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true"><path d="${posterTopPath(seam)}" fill="${topG.bg}"/></svg>${head}`;
    // Staircase: one column per club, column i is i + 1 pieces tall; the 2M step is coral.
    const n = s.clubs.length, labelH = 58, top = seam + seamReach().down + 40 + labelH, bottom = FEED.footRule - 70;
    const ch = Math.min(96, (bottom - top) / n), cw = 150, sx = (W - n * cw) / 2, sy = bottom - n * ch;
    const jig = generateJigsaw({ cols: n, rows: n, width: n * cw, height: n * ch, x: sx, y: sy, seed: 17, tabSize: 0.22 });
    const art = jig.pieces.filter(p => p.row >= n - 1 - p.col)
      .map(p => pieceFill(p, p.col === n - 1 ? 'var(--c-hot)' : p.col % 2 ? '#69b3fe' : '#ffb0ab', baseG.bg)).join('');
    const labels = s.clubs.map((c, i) => {
      const cx = sx + i * cw, colTop = bottom - (i + 1) * ch;
      return at(cx, colTop - labelH - 6, cw, 44, fmtInt(c.holders), `; text-align:center; font-weight:800; color:${i === n - 1 ? 'var(--c-hot)' : 'var(--g-ink)'}`)
        + at(cx, bottom + 14, cw, 30, c.short, '; text-align:center; font-weight:700; color:var(--g-soft)');
    }).join('');
    const body = `<div style="${groundVars(baseG)}">${svg(art)}${labels}</div>`;
    return frame({ ground: baseG.key, kicker: KICKER, idx: [x.slide, x.of], device: v.device, body, src: `Puzzlers per club (pieces placed) · data ${s.asOf}`, under, noRule: true, headGround: topG.key });
  };

  const clubs = () => {
    const x = ctx('clubs'), top = 420, rh = 120, RX = X1 - 330;
    const rows = s.clubs.map((c, i) => {
      const y = top + i * rh, hot = i === s.clubs.length - 1;
      return at(X0, y, 520, 46, `${fmtInt(c.at)} pieces`, '; font-weight:800')
        + at(X0, y + 56, 520, 30, `= ${fmtInt(fives(c.at))} puzzles of 500`, '; color:var(--g-soft)')
        + at(RX, y - 4, 330, 56, fmtInt(c.holders), `; text-align:right; font-weight:800; font-variant-numeric:tabular-nums; color:${hot ? 'var(--c-hot)' : 'var(--g-ink)'}`)
        + at(RX, y + 58, 330, 30, c.holders === 1 ? 'puzzler' : 'puzzlers', '; text-align:right; color:var(--g-soft)');
    }).join('');
    const first = s.clubs[0];
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'The Piece Cruncher clubs',
      body: P(300, 32, 'Every finished puzzle counts, and a pair or team solve counts for everyone at the table.', '; color:var(--g-soft)')
        + rows
        + P(top + 5 * rh + 6, 34, `${pct(first.holders, s.puzzlers)}% of puzzlers on MSP are already in the first club. The other clubs get… exclusive.`, '; font-weight:700')
        + small(1110, `${fmtInt(s.puzzlers)} puzzlers with at least one finished puzzle; suspicious results and private profiles left out. The clubs are the tiers of MSP's Piece Cruncher achievement.`),
    }).html;
  };

  const marathon = () => {
    const x = ctx('marathon'), scale = 50, top = 560, BW = CW;
    const kmMax = km(s.max), xm = X0 + (MARATHON_KM / scale) * BW, xk = X0 + (kmMax / scale) * BW;
    const bar = pieceBar(X0, top - 10, xk - X0, 90, 11, 11, 23);
    const ticks = [0, 25, 50].map(t => {
      const tx = X0 + (t / scale) * BW;
      return `<line x1="${f1(tx)}" y1="${top + 92}" x2="${f1(tx)}" y2="${top + 108}" stroke="var(--g-soft)" stroke-width="2"/>`;
    }).join('') + `<line x1="${X0}" y1="${top + 100}" x2="${X1}" y2="${top + 100}" stroke="var(--g-soft)" stroke-width="2"/>`;
    const flag = `<line x1="${f1(xm)}" y1="${top - 110}" x2="${f1(xm)}" y2="${top + 100}" stroke="var(--g-ink)" stroke-width="4" stroke-dasharray="10 8"/>`;
    const tickLabels = [0, 25, 50].map(t => at(t === 0 ? X0 : t === 50 ? X1 - 120 : X0 + BW / 2 - 60, top + 116, 120, 30, `${t} km`, `; text-align:${t === 0 ? 'left' : t === 50 ? 'right' : 'center'}; color:var(--g-soft)`)).join('');
    return slide(x, 'data', {
      kicker: 'The maths nobody asked for', src: s.src, title: `How far is ${fmtInt(s.max)} pieces?`,
      body: P(300, 32, 'Laid edge to edge, one 500-size piece after another:', '; color:var(--g-soft)')
        + svg(bar + ticks + flag) + tickLabels
        + at(xm - 330, top - 112, 316, 30, `Marathon ${MARATHON_KM.toFixed(1)} km`, '; text-align:right; font-weight:700')
        + at(X0, top - 60, 500, 40, `${kmMax.toFixed(0)} km of pieces`, '; font-weight:800; color:var(--c-hot)')
        + P(top + 200, 48, 'Longer than a marathon.', '; font-weight:800')
        + P(top + 270, 40, 'Running shoes not included.', '; color:var(--c-hot); font-weight:700')
        + P(top + 370, 34, `Or put another way: ${fmtInt(fives(s.max))} puzzles of 500 pieces.`)
        + small(1110, `One piece of a 500-piece puzzle ≈ ${PIECE_CM} cm (a 49 × 36 cm puzzle). The biggest lifetime count on MSP, all puzzle sizes, counted as 500-size pieces.`),
    }).html;
  };

  const typical = () => {
    const x = ctx('typical'), first = s.clubs[0], togo = first.at - s.median, top = 760;
    const n = first.at / 500, hot = Math.floor(s.median / 500);
    const hero = `${fmtInt(s.median)}`;
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'The typical puzzler',
      body: `<p class="h-abs" style="top:300px; width:${CW}px; font-size:${heroFit(hero, 160)}px; font-weight:800; line-height:1; color:var(--c-hot); white-space:nowrap">${hero}</p>`
        + P(480, 44, 'pieces placed', '; font-weight:800')
        + P(552, 32, `That's the median: half of all puzzlers on MSP have placed more, half fewer.`, '; color:var(--g-soft)')
        + svg(generateJigsaw({ cols: n / 2, rows: 2, width: CW, height: 180, x: X0, y: top - 100, seed: 41, tabSize: 0.24 }).pieces.map(p => pieceFill(p, p.row * (n / 2) + p.col < hot ? 'var(--c-hot)' : 'var(--c-base)')).join(''))
        + at(X0, top + 100, 400, 30, `${hot} puzzles of 500`, '; color:var(--c-hot); font-weight:700')
        + at(X1 - 400, top + 100, 400, 30, `${fmtInt(first.at)}`, '; text-align:right; color:var(--g-soft); font-weight:700')
        + P(top + 165, 42, `${fmtInt(togo)} pieces to the first club. That's ${Math.ceil(togo / 500)} puzzles of 500.`, '; font-weight:800')
        + P(top + 278, 38, 'In other words: one good weekend.', '; color:var(--c-hot); font-weight:700')
        + small(1110, `Pieces of every finished puzzle, solo, pairs and teams; ${fmtInt(s.puzzlers)} puzzlers with at least one.`),
    }).html;
  };

  const close = () => {
    const x = ctx('close'), top = 360, rh = 215, BW = CW;
    const toMillion = 1_000_000 - s.bestBelow1m;
    const rows = [
      { big: `${fmtInt(s.near10k)} puzzlers`, line: `are less than one 1000-piece puzzle away from ${fmtInt(10_000)}.`, fill: 0.9 },
      { big: `${fmtInt(s.near100k)} puzzlers`, line: `are less than one 1000-piece puzzle away from ${fmtInt(100_000)}.`, fill: 0.99 },
      { big: '1 puzzler', line: `is ${fmtInt(toMillion)} pieces from a million. About ${Math.ceil(toMillion / 500)} puzzles of 500.`, fill: s.bestBelow1m / 1_000_000 },
    ];
    const art = rows.map((r, i) => {
      const y = top + i * rh + 128;
      return `<rect x="${X0}" y="${y}" width="${BW}" height="22" rx="11" fill="var(--c-base)"/><rect x="${X0}" y="${y}" width="${f1(BW * r.fill)}" height="22" rx="11" fill="var(--c-hot)"/>`;
    }).join('');
    const html = rows.map((r, i) => {
      const y = top + i * rh;
      return at(X0, y, CW, 46, r.big, '; font-weight:800; color:var(--c-hot)') + at(X0, y + 58, CW, 32, r.line, '; line-height:1.2');
    }).join('');
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'So close it hurts',
      body: svg(art) + html
        + P(top + 3 * rh + 10, 38, 'We’ll be watching. Respectfully.', '; font-weight:700; color:var(--g-soft)')
        + small(1110, 'Bars: how far along to the next club (at least). Anonymous counts; we don’t name anyone.'),
    }).html;
  };

  const ask = () => {
    const x = ctx('ask'), n = s.clubs.length, pw = 180, ph = 180, sx = (W - n * pw) / 2, top = 560;
    const jig = generateJigsaw({ cols: n, rows: 1, width: n * pw, height: ph, x: sx, y: top, seed: 5, tabSize: 0.26 });
    const fills = ['#ffb0ab', '#69b3fe', '#ec726f', '#4e54c8', '#ec726f'];
    const art = jig.pieces.map((p, i) => pieceFill(p, fills[i], 'var(--g-bg)')).join('');
    const labels = s.clubs.map((c, i) => at(sx + i * pw, top + ph + 18, pw, 38, c.short, '; text-align:center; font-weight:800')).join('');
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'Which club are you in?',
      body: P(330, 40, 'Tell us your piece count in the comments. <span style="color:var(--c-hot)">Guess first, then check.</span>', '; font-weight:700')
        + svg(art) + labels
        + P(top + ph + 110, 30, 'Members see their progress in Your profile → My achievements → Piece Cruncher.', '; color:var(--g-soft)')
        + P(1040, 36, 'Send this to the friend who always says “just one more puzzle”.', '; font-weight:700'),
    }).html;
  };

  return [cover(), clubs(), marathon(), typical(), close(), ask()];
}

export function clubAlt(s: ClubSpec): string[] {
  const c = s.clubs, first = c[0], toMillion = 1_000_000 - s.bestBelow1m;
  return [
    `Cover: One of you has placed ${fmtInt(s.max)} pieces. We counted every piece logged on MySpeedPuzzling, solo, pairs and teams. Meet the Piece Cruncher clubs. A staircase of puzzle pieces, one step per club, the top step in coral, with the number of puzzlers in each: ${c.map(k => `${k.short} pieces ${fmtInt(k.holders)}`).join(', ')}.`,
    `The Piece Cruncher clubs. Every finished puzzle counts, and a pair or team solve counts for everyone at the table. ${c.map(k => `${fmtInt(k.at)} pieces (${fmtInt(fives(k.at))} puzzles of 500): ${fmtInt(k.holders)} ${k.holders === 1 ? 'puzzler' : 'puzzlers'}`).join('; ')}. ${pct(first.holders, s.puzzlers)}% of puzzlers on MSP are already in the first club. The other clubs get exclusive.`,
    `How far is ${fmtInt(s.max)} pieces? Laid edge to edge, about ${km(s.max).toFixed(0)} km: a bar of coral pieces on a 0 to 50 km scale passes the marathon line at ${MARATHON_KM.toFixed(1)} km. Longer than a marathon. Running shoes not included. Or ${fmtInt(fives(s.max))} puzzles of 500 pieces.`,
    `The typical puzzler: ${fmtInt(s.median)} pieces placed (the median: half of all puzzlers on MSP have placed more, half fewer). A bar of ${first.at / 500} pieces, ${Math.floor(s.median / 500)} of them coral. ${fmtInt(first.at - s.median)} pieces to the first club, ${Math.ceil((first.at - s.median) / 500)} puzzles of 500. One good weekend.`,
    `So close it hurts. ${fmtInt(s.near10k)} puzzlers are less than one 1000-piece puzzle away from ${fmtInt(10_000)} pieces. ${fmtInt(s.near100k)} puzzlers are less than one 1000-piece puzzle away from ${fmtInt(100_000)}. 1 puzzler is ${fmtInt(toMillion)} pieces from a million, about ${Math.ceil(toMillion / 500)} puzzles of 500. Progress bars almost full. We'll be watching. Respectfully.`,
    `Which club are you in? Tell us your piece count in the comments. Guess first, then check. Five puzzle pieces in a row labelled 10k, 100k, 500k, 1M and 2M. Members see their progress in Your profile, My achievements, Piece Cruncher. Send this to the friend who always says "just one more puzzle".`,
  ];
}

export function clubCaption(s: ClubSpec): string {
  const c = s.clubs, first = c[0];
  return [
    `One of you has placed ${fmtInt(s.max)} jigsaw puzzle pieces 🧩 We counted every piece logged on MySpeedPuzzling (solo, pairs and teams) and sorted you into the Piece Cruncher clubs:`,
    '',
    ...c.map(k => `${fmtInt(k.at)} pieces: ${fmtInt(k.holders)} ${k.holders === 1 ? 'puzzler' : 'puzzlers'}`),
    '',
    `Laid edge to edge, ${fmtInt(s.max)} pieces run about ${km(s.max).toFixed(0)} km. Longer than a marathon 🏃`,
    '',
    `The typical puzzler has placed ${fmtInt(s.median)} pieces, so the first club is ${Math.ceil((first.at - s.median) / 500)} puzzles of 500 away. And ${fmtInt(s.near10k)} of you are less than one 1000-piece puzzle short of it.`,
    '',
    'Which club are you in? Tell us your piece count. Members see it in Your profile → My achievements → Piece Cruncher.',
    '',
    'Send this to the friend who always says "just one more puzzle".',
    '',
    '#speedpuzzling #jigsawpuzzle #puzzletime #puzzlecommunity',
  ].join('\n');
}
