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


// ---------------------------------------------------------------- cover art (lab PC1)
const BAND = ['var(--c-base)', '#4e54c8', '#69b3fe', '#ffb0ab', 'var(--c-hot)']; // 10k → 2M: dusk to coral summit
/** A navy pill with a club's count and level, for text sitting on the art. */
const pill = (cx: number, cy: number, c: Club, hot = false) =>
  `<p class="h-abs" data-qa-bg="#222a38" style="left:${f1(cx - 150)}px; top:${f1(cy - 27)}px; width:300px; text-align:center"><span style="display:inline-block; padding:6px 18px 8px; border-radius:999px; background:#222a38; box-shadow:0 6px 14px rgba(10,14,22,.45); font-size:32px; font-weight:800; line-height:1.1; color:${hot ? 'var(--c-hot)' : '#ffffff'}; white-space:nowrap">${fmtInt(c.holders)} <span style="font-weight:600; color:#c7cbe0">· ${c.short}</span></span></p>`;
/** A small flag on a pole, planted at (x, y). */
const flag = (x: number, y: number, hgt: number) =>
  `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y - hgt)}" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
   <path d="M${f1(x + 2)} ${f1(y - hgt)} L${f1(x + hgt * 0.62)} ${f1(y - hgt * 0.8)} L${f1(x + 2)} ${f1(y - hgt * 0.6)} Z" fill="#ffb0ab"/>`;

function stairsArt(s: ClubSpec, artTop: number, bottom: number, bg: string) {
  const n = s.clubs.length, labelH = 52, top = artTop + labelH;
  const ch = Math.min(CW / (2 * n), (bottom - top - 0.25 * 110) / n), cw = ch, stepW = 2 * cw;
  const sx = (W - 2 * n * cw) / 2, sy = bottom - n * ch;
  const jig = generateJigsaw({ cols: 2 * n, rows: n, width: 2 * n * cw, height: n * ch, x: sx, y: sy, seed: 17, tabSize: 0.22 });
  const club = (col: number) => Math.floor(col / 2);
  const art = jig.pieces.filter(p => p.row >= n - 1 - club(p.col))
    .map(p => pieceFill(p, club(p.col) === n - 1 ? 'var(--c-hot)' : club(p.col) % 2 ? '#69b3fe' : '#ffb0ab', bg)).join('');
  const labels = s.clubs.map((c, i) => {
    const cx = sx + i * stepW, colTop = bottom - (i + 1) * ch;
    return at(cx, colTop - 0.25 * ch - labelH, stepW, 44, fmtInt(c.holders), `; text-align:center; font-weight:800; color:${i === n - 1 ? 'var(--c-hot)' : 'var(--g-ink)'}`)
      + at(cx, bottom + 12, stepW, 30, `${c.short} pieces`, '; text-align:center; font-weight:700; color:var(--g-soft)');
  }).join('');
  return { art: svg(art), labels };
}

/** A pyramid of real interlocking pieces: club k from the top is 2k + 1 pieces wide; a flag on the 2M summit.
 *  scale = false: pills on the bands; scale = true: the pyramid sits right, an altitude scale with leader lines left. */
function summitArt(s: ClubSpec, artTop: number, bottom: number, bg: string, scale: boolean) {
  const n = s.clubs.length, cols = 2 * n - 1, flagH = 90;
  const cell = Math.min((scale ? CW - 250 : CW) / cols, (bottom - artTop - flagH) / n);
  const pw = cols * cell, sx = scale ? X1 - pw : (W - pw) / 2, sy = bottom - n * cell, mid = (cols - 1) / 2;
  const jig = generateJigsaw({ cols, rows: n, width: pw, height: n * cell, x: sx, y: sy, seed: 29, tabSize: 0.22 });
  const clubOfRow = (row: number) => n - 1 - row; // row 0 (top) = 2M
  const pieces = jig.pieces.filter(p => Math.abs(p.col - mid) <= p.row)
    .map(p => pieceFill(p, BAND[clubOfRow(p.row)], bg)).join('');
  const peakX = sx + (mid + 0.5) * cell;
  let art = pieces + flag(peakX, sy + 0.12 * cell, flagH);
  let labels = '';
  s.clubs.forEach((c, i) => {
    const row = n - 1 - i, cy = sy + (row + 0.5) * cell, hot = i === n - 1;
    if (!scale) {
      labels += i === n - 1
        ? at(peakX + 70, sy - flagH + 6, 360, 40, `${fmtInt(c.holders)} <span style="font-weight:600; color:var(--g-soft)">· ${c.short}</span>`, '; font-weight:800; color:var(--c-hot)')
        : pill(peakX, cy, c, hot);
    } else {
      const edge = sx + (mid - row) * cell - 0.2 * cell;
      art += `<line x1="${X0 + 215}" y1="${f1(cy)}" x2="${f1(edge - 12)}" y2="${f1(cy)}" stroke="var(--g-soft)" stroke-width="2" stroke-dasharray="4 8"/>`;
      labels += at(X0, cy - 22, 230, 36, `${fmtInt(c.holders)} <span style="font-weight:600; color:var(--g-soft)">· ${c.short}</span>`, `; font-weight:800; white-space:nowrap; color:${hot ? 'var(--c-hot)' : 'var(--g-ink)'}`);
    }
  });
  return { art: svg(art), labels };
}

/** The paper-cut mountain still with code altitude markers: club bands evenly from the foot to the peak. */
function plateArt(s: ClubSpec, pl: MountainPlate, artTop: number, bottom: number, mk: MarkerStyle) {
  // Fit between the seam's knobs and the footer rule; soft edges so the plate's navy melts into the slide's navy.
  const avail = FEED.footRule - 4 - (artTop - 10), k = Math.min(W / pl.w, avail / pl.h), ww = pl.w * k, hh = pl.h * k;
  const left = (W - ww) / 2, top = FEED.footRule - 4 - hh;
  const mask = 'radial-gradient(ellipse 62% 66% at 50% 56%, #000 62%, transparent 100%)';
  const img = `<div style="position:absolute; left:${f1(left)}px; top:${f1(top)}px; width:${f1(ww)}px; height:${f1(hh)}px; -webkit-mask-image:${mask}; mask-image:${mask}"><img src="/${pl.src}" alt="" style="width:100%; height:100%"></div>`;
  const peakX = left + pl.peak.x * k; void peakX;
  const peakY = top + pl.peak.y * k, baseY = top + pl.baseY * k, n = s.clubs.length;
  let art = '', labels = '';
  if (mk === 'header') labels += `<p class="h-abs" data-qa-bg="#222a38" style="left:${X1 - 600}px; top:${f1(baseY - ((n - 0.5) / n) * (baseY - peakY) - 100)}px; width:600px; text-align:right; font-size:30px; font-weight:700; color:#c7cbe0">Pieces placed · puzzlers</p>`;
  s.clubs.forEach((c, i) => {
    const y = baseY - ((i + 0.5) / n) * (baseY - peakY);
    art += `<line x1="${X1 - 250}" y1="${f1(y)}" x2="${X1}" y2="${f1(y)}" stroke="#ffffff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="4 8"/>`;
    const hot = i === n - 1, num = (v: string) => `<span style="color:${hot ? 'var(--c-hot)' : '#ffffff'}">${v}</span>`, dim = (v: string) => `<span style="font-weight:600; color:#c7cbe0">${v}</span>`;
    const who = `${fmtInt(c.holders)} ${c.holders === 1 ? 'puzzler' : 'puzzlers'}`;
    const text = mk === 'past' ? `${num(who)} ${dim('past')} ${fmtInt(c.at)}`
      : mk === 'header' ? `${fmtInt(c.at)}+ ${dim('·')} ${num(fmtInt(c.holders))}`
      : mk === 'club' ? `${c.short} club ${dim('·')} ${num(who)}`
      : mk === 'plain' ? `${c.short}+ ${dim('·')} ${num(who)}`
      : `${num(fmtInt(c.holders))} ${dim('· ' + c.short)}`;
    labels += `<p class="h-abs" data-qa-bg="#222a38" style="left:${X1 - 600}px; top:${f1(y - 50)}px; width:600px; text-align:right"><span style="display:inline-block; padding:4px 14px 6px; border-radius:10px; background:#222a38; font-size:31px; font-weight:800; line-height:1.1; color:#ffffff; white-space:nowrap">${text}</span></p>`;
  });
  void artTop;
  return { art: img + svg(art), labels };
}

// ---------------------------------------------------------------- slides
export type CoverStyle = 'stairs' | 'summit' | 'summit-scale' | 'summit-ai';
/** A paper-cut mountain still (lab PC1): `peak` = summit point and `base` = the mountain's foot line, in plate pixels. */
export interface MountainPlate { src: string; w: number; h: number; peak: { x: number; y: number }; baseY: number }
/** Altitude-marker wording (owner 2026-11-29: "1 · 2M" isn't clear enough). */
export type MarkerStyle = 'short' | 'past' | 'header' | 'club' | 'plain';
export interface ClubLook { cover: CoverStyle; plate?: MountainPlate; markers?: MarkerStyle }
/** Picked cover art (lab PC1 H6, owner pick 2026-11-29: A5's climbers with a bigger summit climber holding the flag). */
export const MOUNTAIN_PLATE: MountainPlate = { src: 'content/labs/PC1/stills/mtn-hero-508.png', w: 1024, h: 640, peak: { x: 552, y: 148 }, baseY: 600 };
/** Closing slide art (lab PC1 base camp, seed 601): tents and a campfire at the foot, the path up to the coral summit. */
export const CAMP_PLATE = { src: 'content/labs/PC1/stills/basecamp-601.png', w: 1024, h: 640 };
export const DEFAULT_LOOK: ClubLook = { cover: 'summit-ai', plate: MOUNTAIN_PLATE, markers: 'plain' };

export function clubSlides(v: Variant, s: ClubSpec, look: ClubLook = DEFAULT_LOOK): string[] {
  const order = ['cover', 'clubs', 'marathon', 'typical', 'close', 'ask'] as const;
  const ctx = (k: typeof order[number]): SlideCtx => ({ v, post: POST, slide: order.indexOf(k) + 1, of: order.length });

  const cover = () => {
    const x = ctx('cover');
    const topG = GROUNDS[v.ground(slotOf(x, 'cover'))], baseG = GROUNDS[v.posterBase ?? 'navyDeep'];
    const dek = 'Solo, pairs and teams. Meet the Piece Cruncher clubs.';
    const T = FEED.contentTop - 60; // headers are gone house-wide; reclaim the empty top band (3 reviewers, 2026-11-29)
    const textBottom = T + 172 + 40;
    const seam = textBottom + 60 + seamReach().up;
    const head = `<div style="${groundVars(topG)}" data-qa-bg="${topG.bg}">
        <h1 class="h-title" style="top:${T}px; width:${CW}px; font-size:72px; line-height:1.04">One of you has placed ${fmtInt(s.max)} pieces.</h1>
        <p class="h-dek h-abs" style="top:${T + 172}px; width:${CW - 20}px; font-size:31px">${h(dek)}</p></div>`;
    const under = `<svg class="h-poster-top" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true"><path d="${posterTopPath(seam)}" fill="${topG.bg}"/></svg>${head}`;
    const artTop = seam + seamReach().down + 20, bottom = FEED.footRule - 60;
    const { art, labels } = look.cover === 'stairs' ? stairsArt(s, artTop, bottom, baseG.bg)
      : look.cover === 'summit-ai' && look.plate ? plateArt(s, look.plate, artTop, bottom, look.markers ?? 'plain')
      : summitArt(s, artTop, bottom, baseG.bg, look.cover === 'summit-scale');
    const body = `<div style="${groundVars(baseG)}">${art}${labels}</div>`;
    return frame({ ground: baseG.key, kicker: KICKER, idx: [x.slide, x.of], device: v.device, body, src: s.src, under, noRule: true, headGround: topG.key });
  };

  /** The clubs as camps on a ridge (owner 2026-11-29: the board was "a wall of white text"). */
  const clubs = () => {
    const x = ctx('clubs'), n = s.clubs.length, baseY = FEED.footRule, y0 = 1030, rise = 90;
    const cx = (i: number) => X0 + 110 + i * ((CW - 220) / (n - 1)), cy = (i: number) => y0 - i * rise;
    // Ridge: a jagged line through the camps, filled down to the footer.
    const pts: Array<[number, number]> = [[0, y0 + 70]];
    for (let i = 0; i < n; i++) {
      if (i) pts.push([(cx(i - 1) + cx(i)) / 2, (cy(i - 1) + cy(i)) / 2 + (i % 2 ? 26 : -18)]);
      pts.push([cx(i) - 46, cy(i) + 4], [cx(i) + 46, cy(i) + 4]);
    }
    pts.push([W, cy(n - 1) + 60]);
    const ridge = `<path d="M${pts.map(([a, b]) => `${f1(a)} ${f1(b)}`).join(' L')} " fill="none"/>`
      + `<path d="M${pts.map(([a, b]) => `${f1(a)} ${f1(b)}`).join(' L')}" fill="none" stroke="#3d4860" stroke-width="4" stroke-linejoin="round"/>`;
    const sz = 74;
    const camps = s.clubs.map((c, i) => {
      const j = generateJigsaw({ cols: 3, rows: 3, width: 3 * sz, height: 3 * sz, x: cx(i) - 1.5 * sz, y: cy(i) - 2 * sz + 6, seed: 61 + i, tabSize: 0.24 });
      return pieceFill(j.pieces[4], BAND[i], 'var(--g-bg)');
    }).join('') + flag(cx(n - 1) + 4, cy(n - 1) - sz + 20, 70);
    const labels = s.clubs.map((c, i) => {
      // Labels above their camp; the summit's above its flag.
      const hot = i === n - 1, top = hot ? cy(i) - sz - 76 - 140 : cy(i) - sz - 168, lx = cx(i) - 100, al = 'center';
      return at(lx, top, 200, 56, fmtInt(c.holders), `; text-align:${al}; font-weight:800; line-height:1; color:${hot ? 'var(--c-hot)' : 'var(--g-ink)'}`)
        + at(lx, top + 60, 200, 30, `${c.short}+ pieces`, `; text-align:${al}; font-weight:600; color:var(--g-soft)`)
        + at(lx, top + 98, 200, 30, `1 in ${fmtInt(Math.round(s.puzzlers / c.holders))}`, `; text-align:${al}; font-weight:700; color:${hot ? 'var(--c-hot)' : '#c7cbe0'}`);
    }).join('');
    const first = s.clubs[0];
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'The Piece Cruncher clubs',
      body: P(300, 32, 'How many of you, and how rare that is.', '; color:var(--g-soft)')
        + svg(ridge + camps) + labels
        + P(1066, 32, `Almost 1 in 2 of you cracked ${fmtInt(first.at)}. After that: exclusive.`, '; font-weight:700')
        + small(1146, `Of ${fmtInt(s.puzzlers)} puzzlers; pair and team solves count for everyone at the table.`),
    }).html;
  };

  const marathon = () => {
    const x = ctx('marathon'), scale = 50, top = 560, BW = CW;
    const kmMax = km(s.max), xm = X0 + (MARATHON_KM / scale) * BW, xk = X0 + (kmMax / scale) * BW;
    const bar = pieceBar(X0, top - 10, xk - X0, 100, 8, 8, 23); // ~square pieces
    const ticks = [0, 25, 50].map(t => {
      const tx = X0 + (t / scale) * BW;
      return `<line x1="${f1(tx)}" y1="${top + 92}" x2="${f1(tx)}" y2="${top + 108}" stroke="var(--g-soft)" stroke-width="2"/>`;
    }).join('') + `<line x1="${X0}" y1="${top + 100}" x2="${X1}" y2="${top + 100}" stroke="var(--g-soft)" stroke-width="2"/>`;
    const flag = `<line x1="${f1(xm)}" y1="${top - 110}" x2="${f1(xm)}" y2="${top + 100}" stroke="var(--g-ink)" stroke-width="4" stroke-dasharray="10 8"/>`;
    const tickLabels = [0, 25, 50].map(t => at(t === 0 ? X0 : t === 50 ? X1 - 120 : X0 + BW / 2 - 60, top + 116, 120, 30, `${t} km`, `; text-align:${t === 0 ? 'left' : t === 50 ? 'right' : 'center'}; color:var(--g-soft)`)).join('');
    return slide(x, 'data', {
      kicker: 'The maths nobody asked for', src: s.src, title: `How far is ${fmtInt(s.max)} pieces?`,
      body: P(300, 32, 'Laid in a line, piece after piece:', '; color:var(--g-soft)')
        + svg(bar + ticks + flag) + tickLabels
        + at(xm - 330, top - 112, 316, 30, `Marathon ${MARATHON_KM.toFixed(1)} km`, '; text-align:right; font-weight:700')
        + at(X0, top - 60, 500, 40, `${kmMax.toFixed(0)} km of pieces`, '; font-weight:800; color:var(--c-hot)')
        + P(top + 200, 48, 'Longer than a marathon.', '; font-weight:800')
        + P(top + 270, 40, 'Running shoes not included.', '; color:var(--c-hot); font-weight:700')
        + P(top + 360, 34, `That’s ${fmtInt(fives(s.max))} puzzles of 500 pieces.`)
        + small(1110, `1 piece ≈ ${PIECE_CM} cm, as in a 49 × 36 cm 500-piece puzzle; every puzzle size counted that way.`),
    }).html;
  };

  const typical = () => {
    const x = ctx('typical'), first = s.clubs[0], togo = first.at - s.median, top = 760;
    const n = first.at / 500, hot = Math.floor(s.median / 500);
    const hero = `${fmtInt(s.median)}`;
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'The median puzzler',
      body: `<p class="h-abs" style="top:300px; width:${CW}px; font-size:${heroFit(hero, 160)}px; font-weight:800; line-height:1; color:var(--c-hot); white-space:nowrap">${hero}</p>`
        + P(480, 44, 'pieces placed', '; font-weight:800')
        + P(552, 32, 'Half of all puzzlers with a finished puzzle have placed more, half fewer.', '; color:var(--g-soft)')
        + svg(generateJigsaw({ cols: n / 2, rows: 2, width: CW, height: 180, x: X0, y: top - 100, seed: 41, tabSize: 0.24 }).pieces.map(p => pieceFill(p, p.row * (n / 2) + p.col < hot ? 'var(--c-hot)' : 'var(--c-base)')).join(''))
        + at(X0, top + 100, 400, 30, `${hot} puzzles of 500`, '; color:var(--c-hot); font-weight:700')
        + at(X1 - 400, top + 100, 400, 30, `first club: ${fmtInt(first.at)}`, '; text-align:right; color:var(--g-soft); font-weight:700')
        + P(top + 175, 44, `${fmtInt(togo)} to go. <span style="color:var(--c-hot)">One good weekend.</span>`, '; font-weight:800')
        + small(1110, `Of ${fmtInt(s.puzzlers)} puzzlers with a finished puzzle; solo, pair and team solves.`),
    }).html;
  };

  /** Three nearly finished puzzles, one piece hovering over its hole (reviewers 2026-11-29: the near-full bars said nothing). */
  const close = () => {
    const x = ctx('close'), top = 380, rh = 215, sz = 60, PX = X0, TX = X0 + 3 * sz + 110;
    const toMillion = 1_000_000 - s.bestBelow1m;
    const rows = [
      { big: `${fmtInt(s.near10k)} puzzlers`, line: `are less than 1000 pieces from ${fmtInt(10_000)}.` },
      { big: `${fmtInt(s.near100k)} puzzlers`, line: `are less than 1000 pieces from ${fmtInt(100_000)}.` },
      { big: '1 puzzler', line: `is ${fmtInt(toMillion)} pieces from ${fmtInt(1_000_000)}.` },
    ];
    const art = rows.map((_, i) => {
      const y = top + i * rh + 8, j = generateJigsaw({ cols: 3, rows: 3, width: 3 * sz, height: 3 * sz, x: PX, y, seed: 71 + i, tabSize: 0.24 });
      const gone = j.pieces[2]; // top-right piece floats up and out
      const hole = `<path d="${gone.d}" fill="none" stroke="var(--g-soft)" stroke-width="2.5" stroke-dasharray="6 6"/>`;
      return j.pieces.filter(p => p !== gone).map(p => pieceFill(p, 'var(--c-hot)')).join('') + hole
        + `<g transform="translate(${f1(sz * 0.75)} ${f1(-sz * 0.6)}) rotate(14 ${f1(PX + 2.5 * sz)} ${f1(y + 0.5 * sz)})">${pieceFill(gone, '#ffb0ab')}</g>`;
    }).join('');
    const html = rows.map((r, i) => {
      const y = top + i * rh;
      return at(TX, y + 6, X1 - TX, 50, r.big, '; font-weight:800; color:var(--c-hot)') + at(TX, y + 66, X1 - TX, 32, r.line, '; line-height:1.25');
    }).join('');
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'So close it hurts',
      body: svg(art) + html
        + P(top + 3 * rh + 20, 40, 'We’ll be watching. Respectfully.', '; font-weight:800')
        + small(1136, 'Anonymous counts.'),
    }).html;
  };

  const ask = () => {
    const x = ctx('ask'), pl = CAMP_PLATE, ww = CW + 40, hh = ww * pl.h / pl.w, top = 400;
    const mask = 'radial-gradient(ellipse 62% 66% at 50% 56%, #000 62%, transparent 100%)';
    const art = `<div style="position:absolute; left:${f1((W - ww) / 2)}px; top:${top}px; width:${f1(ww)}px; height:${hh}px; -webkit-mask-image:${mask}; mask-image:${mask}"><img src="/${pl.src}" alt="" style="width:100%; height:100%"></div>`;
    return slide(x, 'data', {
      kicker: KICKER, src: 'myspeedpuzzling.com', title: 'Which club are you in?',
      body: P(300, 40, 'Tell us your piece count in the comments. <span style="color:var(--c-hot)">Guess first, then check.</span>', '; font-weight:700')
        + art
        + P(top + hh + 24, 30, 'Members: Your profile → My achievements → Piece Cruncher', '; color:var(--g-soft); white-space:nowrap')
        + P(top + hh + 96, 36, 'Send this to the friend who always says “just one more puzzle”.', '; font-weight:700'),
    }).html;
  };

  return [cover(), clubs(), marathon(), typical(), close(), ask()];
}

export function clubAlt(s: ClubSpec): string[] {
  const c = s.clubs, first = c[0], toMillion = 1_000_000 - s.bestBelow1m;
  return [
    `Cover: One of you has placed ${fmtInt(s.max)} pieces. Solo, pairs and teams. Meet the Piece Cruncher clubs. A paper-cut mountain at night: a line of tiny climbers walks up a white path towards the coral summit, where one bigger climber stands holding a flag up high. Markers up the side: ${[...c].reverse().map(k => `${k.short}+ pieces, ${fmtInt(k.holders)} ${k.holders === 1 ? 'puzzler' : 'puzzlers'}`).join('; ')}.`,
    `The Piece Cruncher clubs. How many of you, and how rare that is: five camps on a ridge rising left to right, each a puzzle piece, a flag on the last one. ${c.map(k => `${k.short}+ pieces: ${fmtInt(k.holders)} ${k.holders === 1 ? 'puzzler' : 'puzzlers'}, 1 in ${fmtInt(Math.round(s.puzzlers / k.holders))}`).join('; ')}. Almost 1 in 2 of you cracked ${fmtInt(first.at)}. After that: exclusive. Pair and team solves count for everyone at the table.`,
    `How far is ${fmtInt(s.max)} pieces? Laid in a line, piece after piece, about ${km(s.max).toFixed(0)} km: a bar of coral pieces on a 0 to 50 km scale passes the marathon line at ${MARATHON_KM.toFixed(1)} km. Longer than a marathon. Running shoes not included. That's ${fmtInt(fives(s.max))} puzzles of 500 pieces.`,
    `The median puzzler: ${fmtInt(s.median)} pieces placed. Half of all puzzlers with a finished puzzle have placed more, half fewer. A bar of ${first.at / 500} pieces, ${Math.floor(s.median / 500)} of them coral (15 puzzles of 500), ending at the first club, ${fmtInt(first.at)}. ${fmtInt(first.at - s.median)} to go. One good weekend.`,
    `So close it hurts. Three almost finished puzzles, each with its last piece floating away. ${fmtInt(s.near10k)} puzzlers are less than 1000 pieces from ${fmtInt(10_000)}. ${fmtInt(s.near100k)} puzzlers are less than 1000 pieces from ${fmtInt(100_000)}. 1 puzzler is ${fmtInt(toMillion)} pieces from ${fmtInt(1_000_000)}. We'll be watching. Respectfully.`,
    `Which club are you in? Tell us your piece count in the comments. Guess first, then check. A paper-cut base camp at night: three tents and two climbers by a small campfire at the foot of the mountain, a white path winding up to the coral summit. Members see their progress in Your profile, My achievements, Piece Cruncher. Send this to the friend who always says "just one more puzzle".`,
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
