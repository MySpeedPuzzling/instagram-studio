// "2 puzzlers. Not 2× faster." (Did you know / funny fact, owner picked 2026-11-24 after a brainstorm with a Fable
// advisor): how much faster pairs and teams are than one puzzler alone, from `teamwork` (MSP medians: each puzzler's or
// line-up's best counts once). Coral poster first (funny facts), H1 navy boards after.
//   1 cover     Ravensburger Kitten in a Cup (owner pick) with its own solo and pair medians;
//   2 half      half the solo time would be "perfect teamwork"; the real pair is slower (the other minutes: chatter);
//   3 same      it's not just fast people pairing up: the same puzzlers, own solo vs own pair; 1 in ~80 slower together;
//   4 hands     puzzler-minutes: a pair spends more hands-time than one puzzler alone. Still worth it;
//   5 ladder    1–4 puzzlers on a 500; the 4th puzzler costs nothing extra per hand (a table has four sides);
//   6 thousand  on a 1000, every extra puzzler pays off more ("finally room at the table");
//   7 close     solo or together, who does the edges? + the specific send line.
import { existsSync, readFileSync } from 'node:fs';
import { fetchBoxes } from '../data/boxes.ts';
import { query, type QueryResult } from '../data/db.ts';
import {
  CW, FEED, FEED_H, GROUNDS, W, X0, X1, f1, frame, groundVars, posterTopPath, seamReach, slide, slotOf,
  type SlideCtx, type Variant,
} from '../design/house.ts';
import { escapeHtml as h, fmtDuration, fmtInt } from '../design/page.ts';
import { generateJigsaw } from '../pieces/jigsaw.ts';

/** Paper-cut tables (lab TW1, Z-Image Turbo, 1024 × 768): `card` = the empty white card in plate pixels. */
// Owner's aside under "We won't name the partner." It names people, so it lives in gitignored content/local (public repo).
const LOCAL = 'content/local/teamwork.json';
const sameAside = (): string => existsSync(LOCAL) ? (JSON.parse(readFileSync(LOCAL, 'utf8')).sameAside ?? '') : '';

export const PAIR_PLATE = { src: 'content/labs/TW1/stills/t2-pair-301.png', w: 1024, h: 768, card: { x0: 272, x1: 796, y0: 262, y1: 616 } };
export const FOUR_PLATE = { src: 'content/labs/TW1/stills/t4-four-303.png', w: 1024, h: 768, card: { x0: 330, x1: 690, y0: 285, y1: 575 } };
const plate = (pl: typeof PAIR_PLATE, left: number, top: number, w: number) => {
  const k = w / pl.w, hh = pl.h * k;
  const html = `<div style="position:absolute; left:${f1(left)}px; top:${f1(top)}px; width:${f1(w)}px; height:${f1(hh)}px; border-radius:10px; overflow:hidden; -webkit-mask-image: radial-gradient(ellipse 72% 70% at 50% 50%, #000 78%, transparent 100%); mask-image: radial-gradient(ellipse 72% 70% at 50% 50%, #000 78%, transparent 100%)">
      <img src="/${pl.src}" alt="" style="width:100%; height:100%"></div>`;
  return { html, card: { x: left + pl.card.x0 * k, y: top + pl.card.y0 * k, w: (pl.card.x1 - pl.card.x0) * k, h: (pl.card.y1 - pl.card.y0) * k } };
};

export const POST = 'fun-teamwork'; // funny fact: coral poster (standing feedback, poster colour by type)
const KICKER = 'Did you know? · Pairs and teams';

export interface Rung { size: number; ratio: number; n: number; puzzles: number; minutes: number; speedup: number; handMinutes: number }
export interface Rec { size: number; s: number; puzzle: string; brand: string; img: string; ar: number; unboxed: boolean }
export interface TeamSpec {
  base500: number; base1000: number; puzzles500: number; puzzles1000: number;
  r500: Rung[]; r1000: Rung[];
  same: { puzzlers: number; ratio: number; pctSlower: number; soloMin: number; pairMin: number; oneIn: number };
  ex: { puzzle: string; brand: string; img: string; ar: number; soloMin: number; pairMin: number; lineups: number; puzzlers: number };
  rec500: Rec[]; rec1000: Rec[];
  asOf: string; src: string;
}

export async function buildTeamSpec(o: { fresh: boolean }): Promise<{ spec: TeamSpec; facts: Record<string, QueryResult> }> {
  const facts = { teamwork: query('teamwork', { fresh: o.fresh }), 'teamwork-records': query('teamwork-records', { fresh: o.fresh }) };
  const rows = facts.teamwork.rows;
  const lad = (pc: string) => rows.filter(r => r.kind === 'ladder' && r.pieces === pc);
  const base = (pc: string) => +lad(pc)[0].base_solo_s / 60;
  const rungs = (pc: string): Rung[] => {
    const b = base(pc);
    const solo: Rung = { size: 1, ratio: 1, n: 0, puzzles: +lad(pc)[0].base_puzzles, minutes: b, speedup: 1, handMinutes: b };
    return [solo, ...lad(pc).map(r => ({ size: +r.size, ratio: +r.ratio, n: +r.n, puzzles: +r.puzzles, minutes: b * +r.ratio, speedup: 1 / +r.ratio, handMinutes: b * +r.ratio * +r.size }))];
  };
  const s = rows.find(r => r.kind === 'same'), e = rows.find(r => r.kind === 'example');
  if (!s || !e) throw new Error('teamwork: missing same-puzzler or example row');
  // Thin data stays out (standing feedback): every rung needs >= 150 line-ups on >= 30 puzzles.
  for (const r of [...rungs('500'), ...rungs('1000')].filter(r => r.size > 1)) if (r.n < 150 || r.puzzles < 30) throw new Error(`teamwork: thin rung ${r.size} (${r.n} on ${r.puzzles})`);
  const recRows = facts['teamwork-records'].rows;
  const imgs = await fetchBoxes([e.image, ...recRows.map(r => r.image)], 'puzzle_large');
  const recs = (pc: string): Rec[] => recRows.filter(r => r.pieces === pc).map(r => ({ size: +r.size, s: +r.s, puzzle: r.puzzle, brand: r.brand, img: imgs.get(r.image) ?? '', ar: +r.image_ratio || 1.36, unboxed: r.unboxed === 't' || r.unboxed === 'true' }));
  if (recs('500').length !== 4 || recs('1000').length !== 4 || recs('500').some(r => !r.img)) throw new Error('teamwork: a record or its box is missing');
  const img = imgs.get(e.image);
  if (!img) throw new Error('teamwork: example box image missing');
  const asOf = new Date(facts.teamwork.queried_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Prague' });
  const pctSlower = +s.ratio_comp;
  return {
    facts,
    spec: {
      base500: base('500'), base1000: base('1000'), puzzles500: +lad('500')[0].base_puzzles, puzzles1000: +lad('1000')[0].base_puzzles,
      r500: rungs('500'), r1000: rungs('1000'),
      same: { puzzlers: +s.n, ratio: +s.ratio, pctSlower, soloMin: +s.solo_s / 60, pairMin: +s.pair_s / 60, oneIn: Math.round(100 / pctSlower / 10) * 10 },
      ex: { puzzle: e.puzzle, brand: e.brand, img, ar: +e.image_ratio || 1.36, soloMin: +e.solo_s / 60, pairMin: +e.pair_s / 60, lineups: +e.n, puzzlers: +e.puzzles },
      rec500: recs('500'), rec1000: recs('1000'),
      asOf, src: `Data: myspeedpuzzling.com · ${asOf}`,
    },
  };
}

// ---------------------------------------------------------------- helpers
const min = (m: number) => `${Math.round(m)} min`;
const x1 = (v: number) => `${v.toFixed(1)}×`;
const hm = (m: number) => { const r = Math.round(m); return r >= 60 ? `${Math.floor(r / 60)} h ${String(r % 60).padStart(2, '0')}` : `${r} min`; };
const who = (n: number) => (n === 1 ? 'Alone' : n === 2 ? 'Pair' : `${n} puzzlers`);
const svg = (inner: string) => `<svg style="position:absolute; left:0; top:0" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true">${inner}</svg>`;
const fit = (ar: number, maxW: number, maxH: number) => (maxW / ar <= maxH ? { w: maxW, h: maxW / ar } : { w: maxH * ar, h: maxH });
const P = (top: number, size: number, inner: string, extra = '') =>
  `<p class="h-abs" style="top:${top}px; width:${CW}px; font-size:${size}px; line-height:1.2; color:var(--g-ink)${extra}">${inner}</p>`;
const small = (top: number, inner: string) => `<p class="h-abs" data-qa-small style="top:${top}px; width:${CW}px; font-size:24px; line-height:1.35; color:var(--g-soft)">${inner}</p>`;

/** A row of generator pieces, one per puzzler (coral for the highlighted ones). */
function people(x: number, y: number, n: number, px: number, seed: number, hot = true) {
  const jig = generateJigsaw({ cols: n, rows: 1, width: n * px, height: px, x, y, seed, tabSize: 0.24 });
  return jig.pieces.map(p => `<path d="${p.d}" fill="${hot ? 'var(--c-hot)' : 'var(--c-base)'}" stroke="var(--g-bg)" stroke-width="3" stroke-linejoin="round"/>`).join('');
}

/** A coral stopwatch tag (label + time), like a price tag. */
const tag = (x: number, y: number, label: string, time: string, rot: number) =>
  `<div data-qa-bg="#ec726f" style="position:absolute; left:${f1(x)}px; top:${f1(y)}px; transform:rotate(${rot}deg); padding:10px 22px 12px; background:#ec726f; color:#222a38; border-radius:10px; box-shadow:0 8px 16px rgba(10,14,22,.45); text-align:center; white-space:nowrap">
    <p style="font-size:30px; font-weight:700; line-height:1.1">${h(label)}</p><p style="font-size:56px; font-weight:800; line-height:1.05; font-variant-numeric:tabular-nums">${time}</p></div>`;

// ---------------------------------------------------------------- slides
export function teamSlides(v: Variant, s: TeamSpec): string[] {
  const order = ['cover', 'half', 'same', 'hands', 'ladder', 'records', 'recmath', 'thousand', 'close'] as const;
  const ctx = (k: typeof order[number]): SlideCtx => ({ v, post: POST, slide: order.indexOf(k) + 1, of: order.length });
  const pair = s.r500[1], trio = s.r500[2], four = s.r500[3];

  const cover = () => {
    const x = ctx('cover');
    const topG = GROUNDS[v.ground(slotOf(x, 'cover'))], baseG = GROUNDS[v.posterBase ?? 'navyDeep'];
    const dek = `${fmtInt(pair.n)} pairs vs solo puzzlers on the same puzzles. Somewhere, minutes went missing…`;
    const textBottom = FEED.contentTop + 172 + 2 * 40;
    const seam = textBottom + 60 + seamReach().up;
    const head = `<div style="${groundVars(topG)}" data-qa-bg="${topG.bg}">
        <h1 class="h-title" style="top:${FEED.contentTop}px; width:${CW}px; font-size:76px; line-height:1.04">2 puzzlers. Not 2× faster.</h1>
        <p class="h-dek h-abs" style="top:${FEED.contentTop + 172}px; width:${CW - 20}px; font-size:31px">${h(dek)}</p></div>`;
    const under = `<svg class="h-poster-top" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true"><path d="${posterTopPath(seam)}" fill="${topG.bg}"/></svg>${head}`;
    const e = s.ex, pt = seam + seamReach().down - 10, pw = W - 40;
    const ph = FEED.footRule - 16 - pt, pw2 = Math.min(pw, ph * PAIR_PLATE.w / PAIR_PLATE.h);
    const pl = plate(PAIR_PLATE, (W - pw2) / 2, pt, pw2), c = pl.card;
    const z = fit(e.ar, c.w * 0.86, c.h * 0.86), bx = c.x + (c.w - z.w) / 2, by = c.y + (c.h - z.h) / 2;
    const body = pl.html + `<img src="${e.img}" alt="" style="position:absolute; left:${f1(bx)}px; top:${f1(by)}px; width:${f1(z.w)}px; height:${f1(z.h)}px; object-fit:cover; transform:rotate(-2deg); box-shadow:0 12px 24px rgba(10,14,22,.5); border-radius:4px">`
      + tag(X0, c.y + c.h - 40, 'Median alone', fmtDuration(e.soloMin), -3)
      + tag(X1 - 300, c.y + c.h - 40, 'Median as a pair', fmtDuration(e.pairMin), 2);
    return frame({ ground: baseG.key, kicker: KICKER, idx: [x.slide, x.of], device: v.device, body, src: `Box art: ${e.brand} · ${fmtInt(e.puzzlers)} solo puzzlers, ${fmtInt(e.lineups)} pairs · data ${s.asOf}`, under, noRule: true, headGround: topG.key });
  };

  const half = () => {
    const x = ctx('half'), top = 470, rh = 150, LW = 300, BX = X0 + LW, BW = X1 - BX - 200, max = s.base500;
    const rows = [
      { label: 'Alone', m: s.base500, fill: 'var(--c-base)', dash: false },
      { label: 'Perfect pair', m: s.base500 / 2, fill: 'none', dash: true },
      { label: 'Real pair', m: pair.minutes, fill: 'var(--c-hot)', dash: false },
    ];
    const art = rows.map((r, i) => `<rect x="${BX}" y="${top + i * rh}" width="${f1((r.m / max) * BW)}" height="56" fill="${r.fill}" ${r.dash ? 'stroke="var(--g-ink)" stroke-width="3" stroke-dasharray="10 8"' : ''}/>`).join('');
    const html = rows.map((r, i) => `<p class="h-abs" style="top:${top + i * rh + 8}px; width:${LW - 20}px; font-size:34px; font-weight:700; color:var(--g-ink); white-space:nowrap">${r.label}</p>
      <p class="h-abs" style="left:${f1(BX + (r.m / max) * BW + 16)}px; top:${top + i * rh + 6}px; font-size:40px; font-weight:800; color:${i === 2 ? 'var(--c-hot)' : 'var(--g-ink)'}; white-space:nowrap">${min(r.m)}</p>`).join('');
    const lost = Math.round(pair.minutes) - Math.round(s.base500 / 2);
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: `Half would be ${min(s.base500 / 2)}. A pair takes ${min(pair.minutes)}.`,
      body: svg(art) + html
        + P(330, 32, `Median times on a 500-piece puzzle. Two puzzlers are <b style="color:var(--c-hot)">${x1(pair.speedup)}</b> faster, not 2×.`)
        + P(top + 3 * rh + 30, 40, `The other ${lost} minutes? “Have you seen a piece with a bit of sky on it?”`, '; font-weight:700')
        + small(1060, `Each pair's best time vs the puzzle's solo median (each puzzler's best once), ${fmtInt(pair.n)} pairs on ${fmtInt(pair.puzzles)} puzzles. Alone = the median 500 (${fmtInt(s.puzzles500)} puzzles).`),
    }).html;
  };

  const same = () => {
    const aside = sameAside();
    const x = ctx('same'), n = 10, size = 440, top = 560;
    const jig = generateJigsaw({ cols: n, rows: n, width: size, height: size, x: X0, y: top, seed: 31, tabSize: 0.24 });
    const hot = Math.max(1, Math.round(s.same.pctSlower));
    const art = jig.pieces.map((p, i) => `<path d="${p.d}" fill="${i >= jig.pieces.length - hot ? 'var(--c-hot)' : 'var(--c-base)'}" stroke="var(--g-bg)" stroke-width="3" stroke-linejoin="round"/>`).join('');
    const RX = X0 + size + 44, RW = X1 - RX;
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'Is it just speedy people pairing up?',
      body: P(372, 32, `We checked the same ${fmtInt(s.same.puzzlers)} puzzlers, first tries on 500 pieces: their own median alone <b>${fmtDuration(s.same.soloMin)}</b>, as a pair <b style="color:var(--c-hot)">${fmtDuration(s.same.pairMin)}</b>. Still ${x1(1 / s.same.ratio)} faster.`)
        + svg(art)
        + `<p class="h-abs" style="left:${RX}px; top:${top}px; width:${RW}px; font-size:110px; font-weight:800; line-height:1; color:var(--c-hot)">1 in ${s.same.oneIn}</p>
           <p class="h-abs" style="left:${RX}px; top:${top + 128}px; width:${RW}px; font-size:34px; line-height:1.25; color:var(--g-ink)">is slower with a partner than alone.</p>
           <p class="h-abs" style="left:${RX}px; top:${top + 250}px; width:${RW}px; font-size:34px; font-weight:700; line-height:1.25; color:var(--g-ink)">We won't name the partner.</p>`
        + (aside ? `<p class="h-abs" style="left:${RX}px; top:${top + 350}px; width:${RW}px; font-size:30px; font-style:italic; line-height:1.25; color:var(--g-soft)">${h(aside)}</p>` : '')
        + small(1060, `Puzzlers with at least 5 solo and 5 pair first tries on 500 pieces (the one who logged the pair). 1 piece = 1% of them; ${String(s.same.pctSlower).replace('.', '.')}% are slower together.`),
    }).html;
  };

  const hands = () => {
    const x = ctx('hands'), top = 480, unit = (CW - 40) / (2 * pair.minutes + 4), bh = 64;
    const bar = (y: number, m: number, fill: string) => `<rect x="${X0}" y="${y}" width="${f1(m * unit)}" height="${bh}" fill="${fill}"/>`;
    const art = bar(top, s.base500, 'var(--c-base)')
      + bar(top + 210, pair.minutes, 'var(--c-hot)') + `<rect x="${f1(X0 + pair.minutes * unit + 4)}" y="${top + 210}" width="${f1(pair.minutes * unit)}" height="${bh}" fill="var(--c-hot)"/>`;
    const extra = Math.round(100 * (pair.handMinutes / s.base500 - 1));
    return slide(x, 'data', {
      kicker: 'The maths nobody asked for', src: s.src, title: `${Math.round(pair.handMinutes)} puzzler-minutes for a ${min(s.base500).replace(' min', '')}-minute puzzle`,
      body: svg(art)
        + `<p class="h-abs" style="top:${top - 56}px; width:${CW}px; font-size:30px; font-weight:700; color:var(--g-ink)">Alone: ${min(s.base500)}</p>
           <p class="h-abs" style="top:${top + 154}px; width:${CW}px; font-size:30px; font-weight:700; color:var(--g-ink)">Pair: ${min(pair.minutes)} + ${min(pair.minutes)}</p>`
        + P(top + 330, 40, `Together you spend <span style="color:var(--c-hot)">${extra}% more</span> puzzling time per puzzle.`, '; font-weight:700')
        + P(top + 450, 40, 'Still worth it. Now there’s someone to blame for the missing piece.', '; color:var(--g-soft)')
        + small(1080, 'Puzzler-minutes = median time × puzzlers at the table, 500 pieces.'),
    }).html;
  };

  const ladderSlide = () => {
    const x = ctx('ladder'), top = 400, rh = 118, PX = 64, TX = X0 + 4 * PX + 40;
    const rows = s.r500.map((r, i) => people(X0, top + i * rh, r.size, PX, 40 + i, r.size > 1)).join('');
    const html = s.r500.map((r, i) => `<p class="h-abs" style="left:${TX}px; top:${top + i * rh - 4}px; width:${X1 - TX}px; font-size:40px; font-weight:800; line-height:1.1; color:${r.size === 4 ? 'var(--c-hot)' : 'var(--g-ink)'}">${who(r.size)}: ${min(r.minutes)}</p>
      <p class="h-abs" style="left:${TX}px; top:${top + i * rh + 48}px; width:${X1 - TX}px; font-size:30px; line-height:1.2; color:var(--g-soft)">${r.size === 1 ? 'the median 500' : `${x1(r.speedup)} faster · ${Math.round(r.handMinutes)} puzzler-minutes`}</p>`).join('');
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'Every extra puzzler helps. None doubles it.',
      body: svg(rows) + html
        + P(top + 4 * rh + 10, 36, `Plot twist: 3 puzzlers spend ${Math.round(trio.handMinutes)} puzzler-minutes, 4 spend ${Math.round(four.handMinutes)}. The 4th one is basically free.`, '; font-weight:700')
        + P(top + 4 * rh + 112, 36, 'A table has four sides. Coincidence?', '; color:var(--c-hot); font-weight:700')
        + small(1100, `Median of each line-up's best vs the puzzle's solo median, 500 pieces: ${fmtInt(pair.n)} pairs, ${fmtInt(trio.n)} teams of 3, ${fmtInt(four.n)} teams of 4.`),
    }).html;
  };

  const thousand = () => {
    const x = ctx('thousand'), top = 420, gh = 140, LW = 250, BX = X0 + LW, BW = X1 - BX - 130, max = 3;
    const sizes = [2, 3, 4];
    const art = sizes.map((n, i) => {
      const a = s.r500[n - 1], b = s.r1000[n - 1], y = top + i * gh;
      return `<rect x="${BX}" y="${y}" width="${f1((a.speedup / max) * BW)}" height="40" fill="var(--c-base)"/>
        <rect x="${BX}" y="${y + 50}" width="${f1((b.speedup / max) * BW)}" height="40" fill="var(--c-hot)"/>`;
    }).join('');
    const html = sizes.map((n, i) => {
      const a = s.r500[n - 1], b = s.r1000[n - 1], y = top + i * gh;
      return `<p class="h-abs" style="top:${y + 22}px; width:${LW - 20}px; font-size:34px; font-weight:700; color:var(--g-ink); white-space:nowrap">${who(n)}</p>
        <p class="h-abs" style="left:${f1(BX + (a.speedup / max) * BW + 14)}px; top:${y - 2}px; font-size:32px; font-weight:800; color:var(--g-ink)">${x1(a.speedup)}</p>
        <p class="h-abs" style="left:${f1(BX + (b.speedup / max) * BW + 14)}px; top:${y + 48}px; font-size:32px; font-weight:800; color:var(--c-hot)">${x1(b.speedup)}</p>`;
    }).join('');
    const f4 = s.r1000[3];
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: '1000 pieces: finally room at the table',
      body: `<p class="h-abs" style="top:330px; width:${CW}px; font-size:30px; line-height:1.3; color:var(--g-ink)">How much faster than alone: <b style="color:var(--g-soft)">500 pieces</b> vs <b style="color:var(--c-hot)">1000 pieces</b></p>`
        + svg(art) + html
        + P(top + 3 * gh + 20, 36, `Median 1000: ${hm(s.base1000)} alone, ${hm(f4.minutes)} with 4.`, '; font-weight:700')
        + P(top + 3 * gh + 80, 30, `Records: ${s.rec1000.map(r => fmtDuration(r.s / 60)).join(' · ')} (1 → 4 puzzlers)`, '; color:var(--g-soft)')
        + P(top + 3 * gh + 140, 32, 'More pieces, more elbow room, fewer “that’s MY corner”.', '; color:var(--c-hot); font-weight:700')
        + small(1100, `1000 pieces: ${fmtInt(s.r1000[1].n)} pairs, ${fmtInt(s.r1000[2].n)} teams of 3, ${fmtInt(f4.n)} teams of 4 on ${s.puzzles1000} puzzles with 30+ solo puzzlers. Medians as before.`),
    }).html;
  };

  const close = () => {
    const x = ctx('close');
    const fh = 1060 - 490, fw = fh * FOUR_PLATE.w / FOUR_PLATE.h;
    const pl = plate(FOUR_PLATE, (W - fw) / 2, 490, fw), c = pl.card;
    const side = Math.min(c.w, c.h) * 0.8;
    const jig = generateJigsaw({ cols: 2, rows: 2, width: side, height: side, x: c.x + (c.w - side) / 2, y: c.y + (c.h - side) / 2, seed: 7, tabSize: 0.26 });
    const fills = ['#ec726f', '#69b3fe', '#ffb0ab', '#4e54c8'];
    const art = jig.pieces.map((p, i) => `<path d="${p.d}" fill="${fills[i % 4]}" stroke="#f4f1ea" stroke-width="3" stroke-linejoin="round"/>`).join('');
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'Solo or together?',
      body: P(330, 44, 'And be honest: <span style="color:var(--c-hot)">who does the edges?</span>', '; font-weight:700')
        + P(430, 32, `Tell us in the comments. Solo, pair or the full table of four.`, '; color:var(--g-soft)')
        + pl.html + svg(art)
        + P(1076, 36, 'Send this to the person who “helps” with your puzzles.', '; font-weight:700'),
    }).html;
  };

  /** Medians next to the records (owner 2026-11-24): each record with the box it was set on. */
  const records = () => {
    const x = ctx('records'), top = 400, rh = 166, BXW = 150, C1 = X0 + 280, C2 = X0 + 520;
    const html = s.r500.map((r, i) => {
      const rec = s.rec500[i], y = top + i * rh, z = fit(rec.ar, BXW, rh - 30);
      return `<p class="h-abs" style="top:${y + 34}px; width:260px; font-size:36px; font-weight:700; color:var(--g-ink); white-space:nowrap">${who(r.size)}</p>
        <p class="h-abs" style="left:${C1}px; top:${y + 30}px; font-size:42px; font-weight:800; color:var(--g-soft)">${min(r.minutes)}</p>
        <p class="h-abs" style="left:${C2}px; top:${y + 22}px; font-size:56px; font-weight:800; color:var(--c-hot); font-variant-numeric:tabular-nums">${fmtDuration(rec.s / 60)}</p>
        <img src="${rec.img}" alt="" style="position:absolute; left:${f1(X1 - z.w)}px; top:${f1(y + (rh - 20 - z.h) / 2)}px; width:${f1(z.w)}px; height:${f1(z.h)}px; object-fit:cover; border-radius:3px; box-shadow:0 8px 16px rgba(10,14,22,.5)">
        ${rec.unboxed ? `<p class="h-abs" style="left:${C2}px; top:${y + 92}px; font-size:30px; font-weight:700; color:var(--g-ink)">unboxed!</p>` : ''}`;
    }).join('');
    return slide(x, 'data', {
      kicker: KICKER, src: `Box art: ${[...new Set(s.rec500.map(r => r.brand))].join(', ')} · data ${s.asOf}`, title: 'Typical vs the fastest ever',
      body: `<p class="h-abs" data-qa-small style="left:${C1}px; top:${top - 56}px; font-size:26px; color:var(--g-soft)">Median</p>
          <p class="h-abs" data-qa-small style="left:${C2}px; top:${top - 56}px; font-size:26px; color:var(--g-soft)">Fastest on MSP</p>` + html
        + small(1076, 'Fastest 500-piece time logged on MySpeedPuzzling per group size; suspicious results and private profiles excluded. Each record next to the box it was set on.'),
    }).html;
  };

  /** The punchline: even the record holders pay the same teamwork tax. */
  const recmath = () => {
    const x = ctx('recmath'), top = 470, gh = 150, LW = 250, BX = X0 + LW, BW = X1 - BX - 130, max = 3;
    const sp = (i: number) => s.rec500[0].s / s.rec500[i].s;
    const art = [1, 2, 3].map((i, k) => `<rect x="${BX}" y="${top + k * gh}" width="${f1((s.r500[i].speedup / max) * BW)}" height="40" fill="var(--c-base)"/>
        <rect x="${BX}" y="${top + k * gh + 50}" width="${f1((sp(i) / max) * BW)}" height="40" fill="var(--c-hot)"/>`).join('');
    const html = [1, 2, 3].map((i, k) => `<p class="h-abs" style="top:${top + k * gh + 22}px; width:${LW - 20}px; font-size:34px; font-weight:700; color:var(--g-ink); white-space:nowrap">${who(i + 1)}</p>
        <p class="h-abs" style="left:${f1(BX + (s.r500[i].speedup / max) * BW + 14)}px; top:${top + k * gh - 2}px; font-size:32px; font-weight:800; color:var(--g-ink)">${x1(s.r500[i].speedup)}</p>
        <p class="h-abs" style="left:${f1(BX + (sp(i) / max) * BW + 14)}px; top:${top + k * gh + 48}px; font-size:32px; font-weight:800; color:var(--c-hot)">${x1(sp(i))}</p>`).join('');
    return slide(x, 'data', {
      kicker: KICKER, src: s.src, title: 'Even the fastest can’t cheat the maths',
      body: `<p class="h-abs" style="top:340px; width:${CW}px; font-size:30px; line-height:1.3; color:var(--g-ink)">How much faster than alone, 500 pieces: <b style="color:var(--g-soft)">typical (medians)</b> vs <b style="color:var(--c-hot)">records</b></p>`
        + svg(art) + html
        + P(top + 3 * gh + 30, 38, `The record pair is ${sp(1).toFixed(2)}× faster than the record solo. A typical pair: ${s.r500[1].speedup.toFixed(2)}×.`, '; font-weight:700')
        + P(top + 3 * gh + 150, 34, 'World class or weekend puzzler: two heads still bump.', '; color:var(--g-soft)'),
    }).html;
  };

  return [cover(), half(), same(), hands(), ladderSlide(), records(), recmath(), thousand(), close()];
}

export function teamAlt(s: TeamSpec): string[] {
  const pair = s.r500[1], trio = s.r500[2], four = s.r500[3], e = s.ex;
  return [
    `Cover: 2 puzzlers. Not 2× faster. We compared ${fmtInt(pair.n)} pairs with solo puzzlers on the same puzzles. A paper-cut table seen from above: a coral arm and a blue arm reach for the ${e.brand} ${e.puzzle} box (500 pieces) lying between them, next to a coffee mug; two coral tags: median alone ${fmtDuration(e.soloMin)}, median as a pair ${fmtDuration(e.pairMin)}. Half of ${fmtDuration(e.soloMin)} would be ${fmtDuration(e.soloMin / 2)}.`,
    `Half would be ${min(s.base500 / 2)}. A pair takes ${min(pair.minutes)}. Bars of median times on a 500-piece puzzle: alone ${min(s.base500)}, a perfect pair (dashed) ${min(s.base500 / 2)}, a real pair ${min(pair.minutes)}. Two puzzlers are ${x1(pair.speedup)} faster, not 2×. The other minutes: "Have you seen a piece with a bit of sky on it?"`,
    `Is it just speedy people pairing up? The same ${fmtInt(s.same.puzzlers)} puzzlers, first tries on 500 pieces: their own median alone ${fmtDuration(s.same.soloMin)}, as a pair ${fmtDuration(s.same.pairMin)}. A 10 by 10 grid of pieces with one in coral: 1 in ${s.same.oneIn} is slower with a partner than alone (${s.same.pctSlower}%). We won't name the partner. ${sameAside()}`.trim(),
    `${Math.round(pair.handMinutes)} puzzler-minutes for a ${Math.round(s.base500)}-minute puzzle. Bars: alone ${min(s.base500)}; a pair ${min(pair.minutes)} plus ${min(pair.minutes)}. Together you spend ${Math.round(100 * (pair.handMinutes / s.base500 - 1))}% more puzzling time per puzzle. Still worth it: now there's someone to blame for the missing piece.`,
    `Every extra puzzler helps, none doubles it. Rows of coral pieces, one per puzzler, on a 500: alone ${min(s.base500)}; pair ${min(pair.minutes)} (${x1(pair.speedup)} faster); 3 puzzlers ${min(trio.minutes)} (${x1(trio.speedup)}); 4 puzzlers ${min(four.minutes)} (${x1(four.speedup)}). 3 puzzlers spend ${Math.round(trio.handMinutes)} puzzler-minutes, 4 spend ${Math.round(four.handMinutes)}: the 4th one is basically free. A table has four sides. Coincidence?`,
    `Typical vs the fastest ever, 500 pieces, median and the fastest time logged on MySpeedPuzzling, each record next to the box it was set on: ${s.r500.map((r, i) => `${who(r.size).toLowerCase()} median ${min(r.minutes)}, record ${fmtDuration(s.rec500[i].s / 60)} on ${s.rec500[i].puzzle} (${s.rec500[i].brand})${s.rec500[i].unboxed ? ', without the box picture' : ''}`).join('; ')}.`,
    `Even the fastest can't cheat the maths. How much faster than alone on 500 pieces, typical vs records: ${[1, 2, 3].map(i => `${who(i + 1).toLowerCase()} ${x1(s.r500[i].speedup)} vs ${x1(s.rec500[0].s / s.rec500[i].s)}`).join('; ')}. The record pair is ${x1(s.rec500[0].s / s.rec500[1].s)} faster than the record solo; a typical pair ${x1(s.r500[1].speedup)}. World class or weekend puzzler: two heads still bump.`,
    `1000 pieces: finally room at the table. How much faster than alone, 500 vs 1000 pieces: pair ${x1(pair.speedup)} vs ${x1(s.r1000[1].speedup)}, 3 puzzlers ${x1(trio.speedup)} vs ${x1(s.r1000[2].speedup)}, 4 puzzlers ${x1(four.speedup)} vs ${x1(s.r1000[3].speedup)}. A median 1000 alone takes ${hm(s.base1000)}, with 4 puzzlers ${hm(s.r1000[3].minutes)}. Records on a 1000: ${s.rec1000.map(r => `${who(r.size).toLowerCase()} ${fmtDuration(r.s / 60)}`).join(', ')}.`,
    `Solo or together? And be honest: who does the edges? Tell us in the comments. A paper-cut table seen from above with four hands, one from each side, reaching for four interlocking puzzle pieces in coral, blue, light coral and indigo, two coffee mugs on the table. Send this to the person who "helps" with your puzzles.`,
  ];
}

export function teamCaption(s: TeamSpec): string {
  const pair = s.r500[1], four = s.r500[3];
  return [
    `2 puzzlers are not 2× faster. On a 500-piece jigsaw puzzle, a pair is ${x1(pair.speedup)} faster than one puzzler alone 🧩`,
    '',
    `Median times: alone ${min(s.base500)}, as a pair ${min(pair.minutes)}. Half would be ${min(s.base500 / 2)}.`,
    '',
    `And not just speedy people pairing up: the same ${fmtInt(s.same.puzzlers)} puzzlers are ${x1(1 / s.same.ratio)} faster together. About 1 in ${s.same.oneIn} is slower. We won't name the partner.`,
    '',
    `Even the world's fastest pay the same tax: the fastest pair on MSP (${fmtDuration(s.rec500[1].s / 60)}) is ${x1(s.rec500[0].s / s.rec500[1].s)} faster than the fastest solo (${fmtDuration(s.rec500[0].s / 60)}).`,
    '',
    `A team of 4 is ${x1(four.speedup)} faster, and the 4th puzzler costs no extra puzzling time. A table has four sides 🤔`,
    '',
    `Cover box: ${s.ex.puzzle} by @ravensburgerglobal.`,
    '',
    `Solo or together? And who does the edges? Send this to the person who "helps" with your puzzles.`,
    '',
    '#speedpuzzling #jigsawpuzzle #puzzletime #ravensburger',
  ].join('\n');
}
