// App launch (owner 2026-12-14): MySpeedPuzzling is on the App Store, Android is with Google for review. Lab APP1; the owner
// picked cover A1 ("we have an app."), "as soon as it's ready", app screens only (no footage), the big push waits for Android.
//   1 cover       coral poster, the app's live feed cut into a jigsaw, one last piece (with our logo) to go in;
//   2 account     the website and the app as two pieces that fit; sign in and everything is there;
//   3 shortcuts   press and hold the icon: Add time, Stopwatch, Scan (opens Multiscan: members only), Search; widget, notifications;
//   4 picker      "What should I solve next?" (works without a membership);
//   5 prediction  "Will I finish it tonight?" (membership);
//   6 lending     puzzles out on loan right now (`lending-now`, anonymous total, private profiles out; lending: membership);
//   7 version 1.0 one crooked piece; ☰ menu → Send feedback;
//   8 get it      App Store badge, Android in review, "Send this to whoever still has your puzzle."
// What needs a membership was checked 2026-12-14 against the App Store description's Membership section and the app's code.
// Local inputs (gitignored, content/labs/APP1): cap/*.png = the App Store's own English captures (1320 x 2868, consenting
// accounts or made-up people), badge.svg = Apple's official badge, unmodified, one per layout, icon.png = the app icon.
// Apple's marketing guidelines: "App Store" and "iPhone" spelled so, never "iOS"; the badge is never tilted or animated. The
// phone is our own plain one (as in the Android testers Story), not a drawing of an Apple product.
import { query, type QueryResult } from '../data/db.ts';
import { CW, FEED, FEED_H, GROUNDS, W, X0, X1, f1, frame, groundVars, posterTopPath, seamReach, type GroundKey } from '../design/house.ts';
import { fmtInt } from '../design/page.ts';
import { fitAll, roomiestCut, type Hull } from '../pieces/fit.ts';
import { generateJigsaw, type Jigsaw } from '../pieces/jigsaw.ts';
import HULLS from '../../assets/brand/hulls.json' with { type: 'json' };

const ART = '/content/labs/APP1', LOGO = '/assets/brand/speedpuzzling-logo-outline.svg';
const LOGO_HULL = (HULLS as unknown as Record<string, Hull>)['speedpuzzling-logo-outline'];
const RATIO = 2868 / 1320, INK = '#1d2433', CORAL = '#ec726f', EDGE = '#1d2431';

export interface AppSpec { lent: number; asOf: string }
export function buildAppSpec(o: { fresh: boolean }): { spec: AppSpec; facts: Record<string, QueryResult> } {
  const q = query('lending-now', { fresh: o.fresh });
  return { facts: { 'lending-now': q }, spec: { lent: +q.rows[0].lent_out, asOf: new Date(q.queried_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Prague' }) } };
}

// ---------------------------------------------------------------- the phone
export interface PhoneOpts { x: number; y: number; w: number; img: string; bottom: number; scroll?: number; dim?: number; cut?: { cols: number; rows: number; out: number }; float?: { dx: number; dy: number; rot: number; scale: number } }
let cutCache: { key: string; cut: ReturnType<typeof roomiestCut> } | undefined;
/** A plain phone holding a real screen, cut off at `bottom` (the footer rule). With `cut`, the screen is a jigsaw; piece `out` is
 *  lifted out of its slot and drawn large next to it with our logo, fitted clear of every knob and bite. */
export function phone(o: PhoneOpts): string {
  const b = Math.round(o.w * 0.032), sw = o.w - 2 * b, sh = sw * RATIO, r = o.w * 0.135, s0 = o.scroll ?? 0;
  let cut = '', floating = '';
  if (o.cut) {
    const { cols, rows, out } = o.cut, cell = sw / cols, key = `${cols}/${rows}/${out}`;
    // One cut for every size of the phone: chosen on a 400 px wide screen, then generated at this size from the same seed.
    if (cutCache?.key !== key) cutCache = { key, cut: roomiestCut({ cols, rows, width: 400, height: 400 * RATIO, tabSize: 0.24, jitter: 0.03 }, (j: Jigsaw) => [j.pieces[out]], [LOGO_HULL], 78, 9, 400) };
    const jig = generateJigsaw({ cols, rows, width: sw, height: sh, seed: cutCache.cut.seed, tabSize: 0.24, jitter: 0.03 }), p = jig.pieces[out];
    const lines = jig.pieces.map(q => `<path d="${q.d}" fill="none" stroke="${INK}" stroke-opacity=".17" stroke-width="2.2" stroke-linejoin="round"/>`).join('');
    cut = `<svg width="${f1(sw)}" height="${f1(sh)}" viewBox="0 0 ${f1(sw)} ${f1(sh)}" style="position:absolute; left:0; top:${-s0}px">${lines}<path d="${p.d}" fill="#273041" stroke="${CORAL}" stroke-width="5" stroke-dasharray="12 9" stroke-linejoin="round"/></svg>`;
    if (o.float) {
      const F = o.float, cx = (p.col + 0.5) * cell, cy = (p.row + 0.5) * (sh / rows), [fit] = fitAll([p], [LOGO_HULL], cell * 0.78, cell * 0.09);
      const t = `translate(${f1(cx + F.dx)} ${f1(cy + F.dy)}) rotate(${F.rot}) scale(${F.scale}) translate(${f1(-cx)} ${f1(-cy)})`;
      floating = `<svg data-qa-bleed data-qa-overlap-ok width="${W}" height="${o.bottom}" viewBox="0 0 ${W} ${o.bottom}" style="position:absolute; left:0; top:0; overflow:visible" aria-hidden="true">
        <g transform="translate(${o.x + b} ${o.y + b - s0})"><g transform="${t}"><path d="${p.d}" fill="#0c1119" opacity=".55" transform="translate(8 16)"/><path d="${p.d}" fill="${CORAL}" stroke="${EDGE}" stroke-width="2.5" stroke-linejoin="round"/>
        <image href="${LOGO}" x="${f1(fit.x - fit.px / 2)}" y="${f1(fit.y - fit.px / 2)}" width="${f1(fit.px)}" height="${f1(fit.px)}"/></g></g></svg>`;
    }
  }
  return `<div data-qa-bleed data-qa-overlap-ok aria-hidden="true" style="position:absolute; left:${o.x - 60}px; top:${o.y - 40}px; width:${o.w + 120}px; height:${o.bottom - o.y + 40}px; overflow:hidden">
      <div style="position:absolute; left:60px; top:40px; width:${o.w}px; height:${f1(sh + 2 * b)}px; border-radius:${f1(r)}px; background:#0f141d; box-shadow:0 0 0 3px #5a6479, 0 26px 60px -10px rgba(6,9,15,.75)"></div>
      <div style="position:absolute; left:${60 + b}px; top:${40 + b}px; width:${sw}px; height:${f1(sh)}px; border-radius:${f1(r - b)}px; overflow:hidden; background:#fff">
        <img src="${ART}/cap/${o.img}.png" alt="" style="position:absolute; left:0; top:${-s0}px; width:${sw}px; height:${f1(sh)}px; display:block">${cut}${o.dim ? `<div style="position:absolute; inset:0; background:rgba(20,27,38,${o.dim})"></div>` : ''}</div></div>${floating}`;
}

// ---------------------------------------------------------------- shared bits (lab APP1 uses them too)
export const text = (top: number, size: number, html: string, o: { x?: number; w?: number; color?: string; weight?: number; lh?: number; align?: string } = {}) =>
  `<p class="h-abs" style="left:${o.x ?? X0}px; width:${o.w ?? CW}px; top:${f1(top)}px; margin:0; font-size:${size}px; line-height:${o.lh ?? 1.2}; font-weight:${o.weight ?? 500}; color:${o.color ?? 'var(--g-ink)'}; ${o.align ? `text-align:${o.align};` : ''}">${html}</p>`;
export const badge = (x: number, y: number, w: number) => `<img src="${ART}/badge.svg" alt="Download on the App Store" style="position:absolute; left:${x}px; top:${y}px; width:${w}px; height:${f1(w * 40 / 119.664)}px">`;
const title = (html: string, size: number, top = 96) => `<h1 class="h-title" style="top:${top}px; font-size:${size}px; line-height:1.03; letter-spacing:-0.02em; font-weight:800">${html}</h1>`;

/** Poster cover: coloured top piece with the headline, art on the navy below. The seam follows the text (60 px clear of knobs). */
export function poster(o: { ground?: GroundKey; lines: Array<[text: string, px: number]>; dek?: string; art: (seam: number) => string; src: string; gap?: number }) {
  const top = GROUNDS[o.ground ?? 'coral'];
  let y = 92, head = '';
  for (const [t, px] of o.lines) { head += `<p class="h-abs" style="top:${f1(y)}px; margin:0; font-size:${px}px; line-height:1; letter-spacing:-0.025em; font-weight:800; white-space:nowrap; color:${top.ink}">${t}</p>`; y += px * 1.04; }
  if (o.dek) { y += 18; head += `<p class="h-abs" style="top:${f1(y)}px; margin:0; font-size:40px; line-height:1.25; font-weight:500; color:${top.ink}">${o.dek}</p>`; y += 50; }
  const seam = Math.ceil(y + (o.gap ?? 60) + seamReach().up);
  const under = `<svg class="h-poster-top" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true"><path d="${posterTopPath(seam)}" fill="${top.bg}"/></svg><div style="${groundVars(top)}" data-qa-bg="${top.bg}">${head}</div>`;
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', body: o.art(seam), src: o.src, under, noRule: true, headGround: top.key });
}
export const coverArt = (img: string) => (seam: number) =>
  phone({ x: X0, y: seam + 74, w: 500, img, bottom: FEED.footRule, cut: { cols: 4, rows: 9, out: 10 }, float: { dx: 414, dy: 0, rot: 9, scale: 2.1 } });

const RX = 610, RW = X1 - RX, SRC = 'now on the App Store';
/** A part of a capture (px in the 1320 x 2868 file), lifted out of the phone and shown large. */
interface Lift { x: number; y: number; w: number; h: number; to: number }
function lifted(img: string, c: Lift) {
  const PAD = 26, x = X1 - c.to, k = (c.to - 2 * PAD) / c.w, hh = c.h * k, H = hh + 2 * PAD;
  return `<div data-qa-overlap-ok aria-hidden="true" style="position:absolute; left:${x}px; top:${f1(1128 - H)}px; width:${c.to}px; height:${f1(H)}px; border-radius:22px; background:#fff; box-shadow:0 18px 44px 2px rgba(6,9,15,.7)"><div style="position:absolute; left:${PAD}px; top:${PAD}px; width:${c.to - 2 * PAD}px; height:${f1(hh)}px; overflow:hidden"><img src="${ART}/cap/${img}.png" alt="" style="position:absolute; left:${f1(-c.x * k)}px; top:${f1(-c.y * k)}px; width:${f1(1320 * k)}px; height:${f1(2868 * k)}px; display:block"></div></div>`;
}
/** Navy slide: one question as the title, the phone on the left, a few words on the right, the screen's key part lifted out large
 *  over the phone and, at the bottom, whether it needs a membership. */
function screen(o: { title: string; img: string; right: string; lift: Lift; note: string; src?: string }) {
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: o.src ?? SRC, body: `${title(o.title, 84)}${phone({ x: X0, y: 310, w: 470, img: o.img, bottom: FEED.footRule, dim: 0.28 })}${o.right}${lifted(o.img, o.lift)}
    ${text(1144, 30, o.note, { x: RX, w: RW, color: 'var(--g-soft)' })}` });
}
const say = (top: number, html: string, hot = false) => text(top, 46, html, { x: RX, w: RW, weight: hot ? 800 : 700, lh: 1.16, color: hot ? 'var(--c-hot)' : undefined });

/** Same account: the website and the app as two pieces that fit. */
function account() {
  const top = 318, s = CW / 2, BOX: Hull = [[0.1, 0.06], [0.9, 0.06], [0.9, 0.94], [0.1, 0.94]];
  const { jig, fits } = roomiestCut({ cols: 2, rows: 1, width: CW, height: s, x: X0, y: top, tabSize: 0.22 }, j => j.pieces, [BOX, BOX], 330, 30, 200);
  const logo = (cx: number, cy: number, w: number) => `<image href="${LOGO}" x="${f1(cx - w / 2)}" y="${f1(cy - w / 2)}" width="${w}" height="${w}"/>`;
  const art = fits.map((f, i) => {
    const cy = f.y - 34;
    const pic = i === 0
      ? `<rect x="${f1(f.x - 115)}" y="${f1(cy - 92)}" width="230" height="184" rx="16" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M${f1(f.x - 115)} ${f1(cy - 54)}h230" stroke="${INK}" stroke-width="7"/>${[0, 1, 2].map(d => `<circle cx="${f1(f.x - 92 + d * 20)}" cy="${f1(cy - 73)}" r="6" fill="${INK}"/>`).join('')}${logo(f.x, cy + 19, 112)}`
      : `<rect x="${f1(f.x - 64)}" y="${f1(cy - 112)}" width="128" height="224" rx="24" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M${f1(f.x - 18)} ${f1(cy - 92)}h36" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${logo(f.x, cy + 6, 100)}`;
    return `${pic}<text x="${f1(f.x)}" y="${f1(f.y + 146)}" text-anchor="middle" style="font-size:50px; font-weight:800; fill:${INK}">${i ? 'App' : 'Website'}</text>`;
  }).join('');
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: SRC, body: `${title('Same account.<br>Same puzzles.', 84)}
    <svg style="position:absolute; left:0; top:0" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true">${jig.pieces.map((q, i) => `<path d="${q.d}" fill="${i ? CORAL : '#69b3fe'}" stroke="${GROUNDS.navyDeep.bg}" stroke-width="6" stroke-linejoin="round"/>`).join('')}${art}</svg>
    ${text(838, 50, 'Sign in and it’s all there: your times, photos, collection and people.', { weight: 700, lh: 1.18 })}
    ${text(1012, 38, 'New here? Look around first, no account needed.', { color: 'var(--g-soft)' })}` });
}

const ICONS: Record<string, string> = {
  add: '<path d="M12 5v14M5 12h14"/>',
  watch: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 2.8h5M12 2.8v3M18 6.6l1.4 1.4"/>',
  scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M8 8.5v7M11 8.5v7M13.5 8.5v7M16.2 8.5v7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
};
const ICON_HULL: Hull = [[0.16, 0.12], [0.84, 0.12], [0.84, 0.88], [0.16, 0.88]];

function shortcuts() {
  const rows: Array<[icon: string, name: string, line: string]> = [
    ['add', 'Add time', 'Finished? Type it in, done.'],
    ['watch', 'Stopwatch', 'Start it before the box is open.'],
    ['scan', 'Scan <span style="display:inline-block; vertical-align:7px; margin-left:12px; padding:4px 16px 5px; border-radius:99px; border:2px solid var(--g-soft); font-size:30px; line-height:1.1; font-weight:600; color:var(--g-soft)">members only</span>', 'Box after box into your library.'],
    ['search', 'Search', 'Find a puzzle and see its times.'],
  ];
  const top = 372, s = 168, tx = X0 + s + 56, tw = X1 - tx, col = [CORAL, '#69b3fe', '#ffb0ab', '#97a5f9'];
  const { jig, fits } = roomiestCut({ cols: 1, rows: 4, width: s, height: s * 4, x: X0, y: top, tabSize: 0.24 }, j => j.pieces, rows.map(() => ICON_HULL), 92, 15, 200);
  const art = jig.pieces.map((pc, i) => `<path d="${pc.d}" fill="${col[i]}" stroke="${GROUNDS.navyDeep.bg}" stroke-width="4"/>`).join('')
    + rows.map(([k], i) => `<g transform="translate(${f1(fits[i].x - fits[i].px / 2)} ${f1(fits[i].y - fits[i].px / 2)}) scale(${(fits[i].px / 24).toFixed(3)})" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</g>`).join('');
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: SRC, body: `${title('Hold the icon.<br>Start the clock.', 84)}
    ${[30, 15].map((d, i) => `<div aria-hidden="true" style="position:absolute; left:${X1 - 30 - 150 - d}px; top:${100 - d}px; width:${150 + 2 * d}px; height:${150 + 2 * d}px; box-sizing:border-box; border-radius:${36 + d}px; border:4px solid ${CORAL}; opacity:${i ? 0.9 : 0.4}"></div>`).join('')}<img src="${ART}/icon.png" alt="" style="position:absolute; left:${X1 - 30 - 150}px; top:100px; width:150px; height:150px; border-radius:34px">
    ${text(296, 36, 'Press and hold the app icon for four shortcuts:', { color: 'var(--g-soft)' })}
    <svg style="position:absolute; left:0; top:0" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}" aria-hidden="true">${art}</svg>
    ${rows.map(([, t, d], i) => text(top + i * s + 34, 52, t, { x: tx, w: tw, weight: 800, lh: 1.05 }) + text(top + i * s + 96, 34, d, { x: tx, w: tw, color: 'var(--g-soft)' })).join('')}
    ${text(top + 4 * s + 34, 36, 'Plus a home screen widget and notifications.', { weight: 700 })}` });
}

/** Version 1.0: a 5 x 3 jigsaw, one piece sits crooked. The cut is the one that leaves "1.0" the most room. */
export function crooked(x: number, y: number, cell: number, cols = 5, rows = 3, odd = 7) {
  const size = 46, LABEL: Hull = [[0, 0.32], [1, 0.32], [1, 0.68], [0, 0.68]], px = size * 1.95; // "1.0": 1.95 em wide, capitals 0.7 em high
  const { jig, fits: [fit] } = roomiestCut({ cols, rows, width: cols * cell, height: rows * cell, tabSize: 0.24, jitter: 0.03 }, j => [j.pieces[odd]], [LABEL], px, 22, 200);
  const C = ['#69b3fe', '#97a5f9', '#ffb0ab'], o = jig.pieces[odd], cx = (o.col + 0.5) * cell, cy = (o.row + 0.5) * cell;
  return `<svg width="${W}" height="${rows * cell + y + 80}" style="position:absolute; left:0; top:0; overflow:visible" aria-hidden="true"><g transform="translate(${x} ${y})">
    ${jig.pieces.map((q, i) => `<path d="${q.d}" fill="${i === odd ? '#273041' : C[(q.col + 2 * q.row) % 3]}" stroke="${EDGE}" stroke-width="5" stroke-linejoin="round"/>`).join('')}
    <g transform="translate(10 -16) rotate(13 ${f1(cx)} ${f1(cy)})"><path d="${o.d}" fill="#0c1119" opacity=".5" transform="translate(8 14)"/><path d="${o.d}" fill="${CORAL}" stroke="${EDGE}" stroke-width="5" stroke-linejoin="round"/>
      <text x="${f1(fit.x)}" y="${f1(fit.y + size * 0.35)}" text-anchor="middle" style="font-size:${size}px; font-weight:800; fill:${INK}">1.0</text></g></g></svg>`;
}
/** The app's ☰ button, drawn (the glyph isn't in our font). */
const MENU = `<svg width="38" height="30" viewBox="0 0 38 30" style="display:inline-block; vertical-align:-3px" role="img" aria-label="menu"><path d="M4 5h30M4 15h30M4 25h30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`;

export const coverSlide = () => poster({ lines: [['Puzzlers,', 104], ['we have an app.', 118]], dek: 'MySpeedPuzzling is on the App Store.', art: coverArt('activity'), src: 'iPhone now, Android next' });

/** The carousel; render inside activateVariant(HOUSE). */
export function appSlides(s: AppSpec): string[] {
  return [
    coverSlide(),
    account(),
    shortcuts(),
    screen({ title: 'What should I<br>solve next?', img: 'picker', note: 'No membership needed', lift: { x: 98, y: 1408, w: 700, h: 286, to: 760 }, right: say(360, 'Tell it your mood and it picks a puzzle from your shelf.') + say(630, 'Then blame<br>the app.', true) }),
    screen({ title: 'Will I finish<br>it tonight?', img: 'prediction', note: 'A membership feature', lift: { x: 88, y: 596, w: 800, h: 158, to: 800 },
      right: text(352, 120, '≈ 1 h', { x: RX, w: RW, weight: 800, lh: 1, color: 'var(--c-hot)' }) + say(490, 'Your own predicted time, before you open the box.') + say(730, '“Just one more piece” not included.') }),
    screen({ title: 'Who has<br>that puzzle?', img: 'lent', note: 'A membership feature', src: `Data: myspeedpuzzling.com · ${s.asOf}`, lift: { x: 75, y: 936, w: 880, h: 364, to: 760 },
      right: text(335, 130, fmtInt(s.lent), { x: RX, w: RW, weight: 800, lh: 1, color: 'var(--c-hot)' }) + text(472, 42, 'puzzles are out on loan on MySpeedPuzzling.', { x: RX, w: RW, weight: 700 }) + text(660, 44, 'Grandma, we know it’s you.', { x: RX, w: RW, weight: 800 }) }),
    frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: 'version 1.0', body: `${title('It’s version 1.0.<br>Be gentle.', 96)}${crooked(X0, 335, 180)}
      ${text(905, 46, 'We tested it a lot. A piece or two may still sit crooked.', { weight: 700 })}${text(1042, 38, `Found one? Tap ${MENU}, then <b style="color:var(--g-ink)">Send feedback</b>.<br>Or message us here. We read everything.`, { color: 'var(--g-soft)' })}` }),
    frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: 'link in bio', body: `${title('Get it today.', 96)}
      <img src="${ART}/icon.png" alt="" style="position:absolute; left:${X0}px; top:250px; width:210px; height:210px; border-radius:47px">
      ${text(268, 52, 'iPhone', { x: 340, w: 650, weight: 800, lh: 1.05 })}${text(279, 38, 'free to download', { x: 548, w: 440, color: 'var(--g-soft)' })}${badge(340, 350, 330)}${text(375, 48, 'Link in bio', { x: 706, w: 284, weight: 800, lh: 1.1, color: 'var(--c-hot)' })}
      ${text(530, 52, 'Android', { weight: 800, lh: 1.05 })}${text(598, 42, 'It’s with Google for review. We’ll post the day it’s out, and the website works on your phone meanwhile.', { color: 'var(--g-soft)' })}
      <div class="h-abs" data-qa-bg="${CORAL}" style="top:830px; background:${CORAL}; border-radius:14px; padding:36px 40px 40px; box-sizing:border-box"><p style="margin:0; font-size:60px; font-weight:800; line-height:1.08; color:${INK}">Send this to whoever still has your puzzle.</p><p style="margin:16px 0 0; font-size:38px; font-weight:500; line-height:1.2; color:${INK}">They’ll know why.</p></div>` }),
  ];
}

/** Launch Story: the link sticker goes into the empty band under the badge (posted by hand). */
export const appStory = () => frame({ ground: 'navyDeep', kind: 'story', kicker: '', device: 'piece', src: 'Android is next', body: `<h1 class="h-title" style="top:216px; font-size:118px; line-height:1; letter-spacing:-0.025em; font-weight:800">Puzzlers,<br><span style="color:var(--c-hot)">we have an app.</span></h1>
  ${phone({ x: X0, y: 510, w: 500, img: 'activity', bottom: 1290, cut: { cols: 4, rows: 9, out: 10 }, float: { dx: 414, dy: 60, rot: 9, scale: 2.1 } })}
  <div class="h-rule" style="top:1290px"></div>${badge(375, 1330, 330)}` });

export function appAlt(s: AppSpec): string[] {
  return [
    'Cover on a coral and navy puzzle poster: Puzzlers, we have an app. MySpeedPuzzling is on the App Store. Below, a phone shows the app’s list of the latest speed puzzling times, cut into jigsaw pieces. One piece is missing, and a big coral piece with the MySpeedPuzzling logo waits next to the gap. iPhone now, Android next.',
    'Same account. Same puzzles. Two big jigsaw pieces fit together: a blue one with a browser window, labelled Website, and a coral one with a phone, labelled App. Both show the MySpeedPuzzling logo. Sign in and it’s all there: your times, photos, collection and people. New here? Look around first, no account needed.',
    'Hold the icon. Start the clock. The app icon with two coral rings around it. Press and hold it for four shortcuts, shown as a column of four puzzle pieces: Add time, Stopwatch, Scan (box after box into your library, members only) and Search. Plus a home screen widget and notifications.',
    'What should I solve next? The app’s picker on a phone has moods like Surprise me, Quick one and Dust off the shelf. Its pick is enlarged: Visiting Paris by Ravensburger, 500 pieces, in your collection. Tell it your mood and it picks a puzzle from your shelf. Then blame the app. No membership needed.',
    'Will I finish it tonight? About 1 hour: your own predicted time, before you open the box. The example is Flower Market, France, 500 pieces by Ravensburger, with the app’s answer enlarged: about 1 hour for you, likely 59 to 65 minutes. “Just one more piece” not included. A membership feature.',
    `Who has that puzzle? ${fmtInt(s.lent)} puzzles are out on loan on MySpeedPuzzling. The app’s list of lent puzzles with one entry enlarged: Market Town Haven, 500 pieces by Ravensburger, lent to Grandma. Grandma, we know it’s you. A membership feature.`,
    'It’s version 1.0. Be gentle. A jigsaw of blue, purple and pink pieces with one coral piece, marked 1.0, sitting crooked in its place. We tested it a lot, but a piece or two may still sit crooked. Found one? Tap the menu in the app, then Send feedback. Or message us here. We read everything.',
    'Get it today. iPhone: free to download, with the app icon and the Download on the App Store badge. Link in bio. Android: it’s with Google for review. We’ll post the day it’s out, and the website works on your phone meanwhile. Send this to whoever still has your puzzle. They’ll know why.',
  ].map(a => a.replace(/’/g, "'").replace(/[“”]/g, '"'));
}

export const appCaption = () => [
  'We have an app 🧩 MySpeedPuzzling, the jigsaw puzzle tracker, is now on the App Store.',
  '',
  "Time your puzzles, keep your collection in order and let the app pick the next one from your shelf. It's the same account as on the website, so your times are already there when you sign in.",
  '',
  "This is version 1.0 and we're a small team, so a piece or two may still sit crooked. Tell us in the app (☰ → Send feedback) or message us here. We read everything.",
  '',
  "Android puzzlers: your app is with Google for review. We'll post the day it's out, and until then the website works on your phone.",
  '',
  'Timing, your collection and the picker work without a membership. Charts, predicted times and lending come with one.',
  '',
  'iPhone link in bio. What should we add first?',
  '',
  'Boxes on slides 4 to 6: @ravensburgerglobal',
  '',
  '#jigsawpuzzle #speedpuzzling #puzzletracker #myspeedpuzzling',
].join('\n');
