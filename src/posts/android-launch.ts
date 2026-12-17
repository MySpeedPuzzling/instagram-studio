// Android launch (owner 2026-12-17): MySpeedPuzzling is on Google Play, a day after our newsletter said "up to three weeks". The owner
// asked for the Android icon on the first slide, the excitement, a gentle call for bugs and ideas, and "spread the word! MSP is now
// fully on mobile". Follows the App Store carousel (app-launch.ts), so it repeats only what Android puzzlers skipped on Monday.
//   1 cover      indigo poster, the Android robot in a Santa hat next to a phone with the Android app's real welcome screen;
//   2 calendar   "up to three weeks" from 16 Dec = 6 Jan, as a 21-piece jigsaw; it came the next day; thanks to the testers;
//   3 last piece website, iPhone and Android as three pieces that fit: same account;
//   4 shortcuts  press and hold the icon (the same four shortcuts as on the iPhone), widgets;
//   5 be gentle  it's early: bugs and ideas through ☰ → Send feedback or a message;
//   6 spread     both phones on two joined pieces, a store badge under each, "send this to a puzzler with an Android phone".
// Facts (app repo, 2026-12-17): newsletter 5 (16 Dec): Google's approval "can still take up to three weeks. We really wanted to make it by
// Christmas, but the waiting time is crazy long."; production access and the release approved 17 Dec; closed test 39 testers + the owner ("more than 40" in the Play application), so the slide says "40 or so";
// the Scan shortcut opens Multiscan (members only), the streak in the "My puzzling" widget is for members.
// Google's rules: the robot may be modified when its Creative Commons line is in the creative (slide 6); no Android wordmark;
// the Google Play badge is the official file, unmodified, at least as large as the other store's badge.
// Local inputs (gitignored, content/labs/APP1): cap/and-welcome.png (guest welcome screen, emulator, 1080 x 2400, cut off above the
// community list so no puzzler's name shows), badge-play.png, badge.svg, icon-santa.png (the Play icon).
import { santaHat } from '../design/build-logo.ts';
import { CW, FEED, FEED_H, GROUNDS, W, X0, f1, frame } from '../design/house.ts';
import { roomiestCut, type Hull } from '../pieces/fit.ts';
import { MENU, badge, device, poster, shortcuts, stage, text, title } from './app-launch.ts';

const ART = '/content/labs/APP1', LOGO = '/assets/brand/speedpuzzling-logo-outline.svg';
const INK = '#1d2433', CORAL = '#ec726f', SKY = '#69b3fe', PEACH = '#ffb0ab', LILAC = '#97a5f9', BG = GROUNDS.navyDeep.bg;
const SRC = 'now on Google Play';
/** Owner 2026-12-17: the address people can type; it opens the right store (a computer gets the app page). */
const GET = 'myspeedpuzzling.com/get-app';

// Google's flat robot head (developer.android.com, android-head_flat.svg), 152 x 89.
const HEAD = 'M151.025 85.224q-.071-.464-.147-.92a75.665 75.665 0 0 0-7.546-22.597 76.5 76.5 0 0 0-5.511-8.995 76 76 0 0 0-8.322-9.808 76.034 76.034 0 0 0-13.398-10.626q.042-.074.085-.148 2.286-3.948 4.572-7.897l4.47-7.712a3946 3946 0 0 0 3.208-5.54q.38-.658.604-1.355a6.97 6.97 0 0 0-.652-5.702 6.9 6.9 0 0 0-2.406-2.398 7 7 0 0 0-2.954-.95 7 7 0 0 0-2.376.206 6.93 6.93 0 0 0-4.22 3.227q-1.606 2.77-3.208 5.54l-4.47 7.712c-1.523 2.634-3.05 5.263-4.573 7.897q-.25.43-.5.865c-.232-.092-.46-.184-.692-.272-8.398-3.205-17.511-4.958-27.036-4.958q-.39-.001-.78.004A75.7 75.7 0 0 0 50.977 25q-1.317.46-2.608.968-.234-.404-.467-.806-2.286-3.95-4.573-7.897l-4.47-7.713a4385 4385 0 0 1-3.208-5.54A6.93 6.93 0 0 0 29.055.58a6.9 6.9 0 0 0-2.954.95 6.92 6.92 0 0 0-3.157 4.185 6.96 6.96 0 0 0 .703 5.27l3.208 5.54 4.47 7.713c1.523 2.634 3.05 5.263 4.573 7.897.01.022.025.044.036.066a76.3 76.3 0 0 0-13.527 10.711 76.5 76.5 0 0 0-8.322 9.808 75.4 75.4 0 0 0-5.51 8.995 75.7 75.7 0 0 0-7.546 22.597 76.038 76.038 0 0 0-.581 4.247h151a77 77 0 0 0-.434-3.327z';
const EYES = 'M115.225 67.663c3.022-2.012 3.461-6.668.981-10.4-2.48-3.73-6.939-5.123-9.96-3.11-3.021 2.012-3.46 6.668-.98 10.4 2.479 3.73 6.938 5.123 9.959 3.11M46.762 64.564c2.48-3.73 2.04-8.387-.98-10.4-3.022-2.012-7.481-.619-9.96 3.112s-2.041 8.387.98 10.4 7.48.62 9.96-3.112';
/** The robot's head, centred on (cx, cy), `w` px wide; with `hat`, our logo's December hat sits between the antennas. */
export function robot(o: { cx: number; cy: number; w: number; rot?: number; fill?: string; eyes?: string; hat?: boolean }): string {
  const k = o.w / 152, hat = o.hat ? santaHat(860.16) : undefined, h = 0.172;
  return `<g transform="translate(${f1(o.cx)} ${f1(o.cy)}) rotate(${o.rot ?? 0}) scale(${k.toFixed(4)}) translate(-76 -44.5)"><path d="${HEAD}" fill="${o.fill ?? '#34A853'}"/><path d="${EYES}" fill="${o.eyes ?? '#202124'}"/>
    ${hat ? `<defs>${hat.defs}</defs><g transform="translate(${f1(76 - 482 * h)} ${f1(25 - 150 * h)}) scale(${h})">${hat.body}</g>` : ''}</g>`;
}

/** A plain Android phone (camera hole in the middle) with a real screen; turnable, put it inside `stage()`. */
export function droid(o: { x: number; y: number; w: number; img: string; rot?: number }): string {
  const b = Math.round(o.w * 0.026), sw = o.w - 2 * b, sh = sw * 2400 / 1080, r = o.w * 0.095;
  return `<div style="position:absolute; left:${o.x}px; top:${o.y}px; width:${o.w}px; height:${f1(sh + 2 * b)}px; transform:rotate(${o.rot ?? 0}deg); border-radius:${f1(r)}px; background:#0f141d; box-shadow:0 0 0 3px #5a6479, 0 26px 70px 0 rgba(6,9,15,.8)">
    <div style="position:absolute; left:${b}px; top:${b}px; width:${sw}px; height:${f1(sh)}px; border-radius:${f1(r - b)}px; overflow:hidden; background:#fff"><img src="${ART}/cap/${o.img}.png" alt="" style="position:absolute; left:0; top:0; width:${sw}px; height:${f1(sh)}px; display:block"><div style="position:absolute; left:${f1(sw / 2 - sw * 0.026)}px; top:${f1(sw * 0.04)}px; width:${f1(sw * 0.052)}px; height:${f1(sw * 0.052)}px; border-radius:50%; background:#0f141d"></div></div></div>`;
}
const svg = (h: number, body: string) => `<svg data-qa-bleed data-qa-overlap-ok style="position:absolute; left:0; top:0; overflow:visible" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" aria-hidden="true">${body}</svg>`;

const cover = () => poster({
  ground: 'indigo', lines: [['Android puzzlers,', 104], ['it’s your turn!', 124]], dek: 'MySpeedPuzzling is now on Google Play.', src: GET,
  art: seam => stage(FEED.footRule, droid({ x: 400, y: seam + 10, w: 560, img: 'and-welcome', rot: -7 }) + svg(FEED.footRule, robot({ cx: 268, cy: FEED.footRule - 86, w: 420, rot: 4, hat: true }))),
});

/** Three weeks from Thu 17 Dec to Wed 6 Jan, one piece per day: our guess is the last one, Google answered on the first. */
function calendar() {
  const cell = CW / 7, top = 384, rows = 3, NUM: Hull = [[0.1, 0.2], [0.9, 0.2], [0.9, 0.8], [0.1, 0.8]];
  const { jig, fits } = roomiestCut({ cols: 7, rows, width: CW, height: cell * rows, x: X0, y: top, tabSize: 0.22, jitter: 0.02 }, j => j.pieces, Array.from({ length: 21 }, () => NUM), 60, 12, 600);
  const day = (i: number) => new Date(Date.UTC(2026, 11, 17 + i)).getUTCDate();
  const cells = jig.pieces.map((p, i) => {
    const hit = i === 0, guess = i === 20, f = fits[i];
    if (hit) return '';
    return `<path d="${p.d}" fill="${guess ? PEACH : '#3d475b'}" stroke="${BG}" stroke-width="4"/><text x="${f1(f.x)}" y="${f1(f.y + 13)}" text-anchor="middle" style="font-size:38px; font-weight:${guess ? 800 : 600}; fill:${guess ? INK : '#dfe3ea'}">${day(i)}</text>`;
  }).join('');
  const p = jig.pieces[0], cx = X0 + cell / 2, cy = top + cell / 2;
  const hit = `<g transform="translate(${f1(cx - 2)} ${f1(cy - 8)}) rotate(-6) scale(1.1) translate(${f1(-cx)} ${f1(-cy)})"><path d="${p.d}" fill="#060a10" opacity=".55" transform="translate(6 10)"/><path d="${p.d}" fill="${CORAL}" stroke="${BG}" stroke-width="3"/>
    ${robot({ cx: fits[0].x, cy: fits[0].y, w: 66, fill: INK, eyes: CORAL })}</g>`;
  const wd = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'].map((d, i) => text(312, 32, i ? d : 'Thu 17', { x: X0 + i * cell, w: cell, align: 'center', weight: i ? 500 : 800, color: i ? 'var(--g-soft)' : 'var(--c-hot)' })).join('');
  const end = top + rows * cell;
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: 'newsletter, 16 Dec 2026', body: `${title('We said three weeks.<br>It came the next day.', 88)}${wd}${svg(FEED_H, cells + hit)}
    ${text(end + 20, 36, '17 Dec: it’s out', { weight: 800, color: 'var(--c-hot)' })}${text(end + 20, 36, '6 Jan: what we expected', { weight: 800, align: 'right', color: PEACH })}
    ${text(end + 100, 42, 'On Wednesday our newsletter said Google’s approval “can still take up to three weeks”. On Thursday the app was out.', { weight: 700, lh: 1.2 })}
    ${text(end + 268, 36, 'We’ve never been so happy to be wrong. A big thank you to the 40 or so puzzlers who tested it first!', { color: 'var(--g-soft)' })}` });
}

/** Website, iPhone and Android as three pieces; the Android piece completes the row. */
function lastPiece() {
  const s = CW / 3, top = 372, BOX: Hull = [[0.14, 0.04], [0.86, 0.04], [0.86, 0.96], [0.14, 0.96]];
  const { jig, fits } = roomiestCut({ cols: 3, rows: 1, width: CW, height: s * 1.12, x: X0, y: top, tabSize: 0.2 }, j => j.pieces, [BOX, BOX, BOX], 232, 26, 400);
  const logo = (cx: number, cy: number, w: number) => `<image href="${LOGO}" x="${f1(cx - w / 2)}" y="${f1(cy - w / 2)}" width="${w}" height="${w}"/>`;
  const box = (cx: number, cy: number, w: number, h: number, r: number) => `<rect x="${f1(cx - w / 2)}" y="${f1(cy - h / 2)}" width="${w}" height="${h}" rx="${r}" fill="#fff" stroke="${INK}" stroke-width="6"/>`;
  const art = jig.pieces.map((p, i) => {
    const { x, y } = fits[i], cy = y - 34;
    const pic = i === 0 ? box(x, cy, 164, 136, 14) + `<path d="M${f1(x - 82)} ${f1(cy - 38)}h164" stroke="${INK}" stroke-width="6"/>${logo(x, cy + 15, 84)}`
      : i === 1 ? box(x, cy, 104, 184, 22) + `<path d="M${f1(x - 15)} ${f1(cy - 76)}h30" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>${logo(x, cy + 6, 82)}`
        : robot({ cx: x, cy: cy + 8, w: 168, fill: INK, eyes: CORAL });
    const g = `<path d="${p.d}" fill="${[SKY, LILAC, CORAL][i]}" stroke="${BG}" stroke-width="5" stroke-linejoin="round"/>${pic}<text x="${f1(x)}" y="${f1(y + 122)}" text-anchor="middle" style="font-size:40px; font-weight:800; fill:${INK}">${['Website', 'iPhone', 'Android'][i]}</text>`;
    return g;
  }).join('');
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: SRC, body: `${title('The last piece<br>is in.', 104)}${svg(FEED_H, art)}
    ${text(800, 52, 'One account, everywhere. Sign in and your times, photos and collection are all there.', { weight: 700, lh: 1.18 })}
    ${text(1040, 38, 'New here? Look around first, no account needed.', { color: 'var(--g-soft)' })}` });
}

/** A jigsaw with one crooked piece: the robot's. */
function gentle() {
  const cell = 180, x0 = X0, y0 = 335, ROBOT: Hull = [[0, 0.2], [1, 0.2], [1, 0.8], [0, 0.8]], odd = 7;
  const { jig, fits: [fit] } = roomiestCut({ cols: 5, rows: 3, width: 5 * cell, height: 3 * cell, x: x0, y: y0, tabSize: 0.24, jitter: 0.03 }, j => [j.pieces[odd]], [ROBOT], 100, 14, 200);
  const C = [SKY, LILAC, PEACH], o = jig.pieces[odd], cx = x0 + 2.5 * cell, cy = y0 + 1.5 * cell;
  const art = jig.pieces.map((q, i) => `<path d="${q.d}" fill="${i === odd ? '#273041' : C[(q.col + 2 * q.row) % 3]}" stroke="${BG}" stroke-width="5" stroke-linejoin="round"/>`).join('')
    + `<g transform="translate(10 -16) rotate(13 ${cx} ${cy})"><path d="${o.d}" fill="#0c1119" opacity=".5" transform="translate(8 14)"/><path d="${o.d}" fill="${CORAL}" stroke="${BG}" stroke-width="5" stroke-linejoin="round"/>${robot({ cx: fit.x, cy: fit.y, w: 104, fill: INK, eyes: CORAL })}</g>`;
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: 'we read everything', body: `${title('It’s still early.<br>Please be gentle.', 96)}${svg(FEED_H, art)}
    ${text(905, 46, 'A piece or two may still sit crooked. Found one? Got an idea? We want both.', { weight: 700 })}
    ${text(1042, 38, `In the app: tap ${MENU}, then <b style="color:var(--g-ink)">Send feedback</b>.<br>Or just message us here.`, { color: 'var(--g-soft)' })}` });
}

const playBadge = (x: number, y: number, w: number) => { const k = w / 564; return `<img src="${ART}/badge-play.png" alt="Get it on Google Play" style="position:absolute; left:${f1(x - 41 * k)}px; top:${f1(y - 41 * k)}px; width:${f1(646 * k)}px; height:${f1(250 * k)}px">`; };
const LEGAL = 'The Android robot is reproduced or modified from work created and shared by Google and used according to terms described in the Creative Commons 3.0 Attribution License. Google Play and the Google Play logo are trademarks of Google LLC.';

/** Both phones with the same app, each on its own piece, the two pieces locked together; a badge under each. */
function spread() {
  const top = 296, h = 418, pw = 316, /* wide enough that the cut falls above the live community list: no puzzler's name shows */ cx = [X0 + CW / 4, X0 + 3 * CW / 4];
  const { jig } = roomiestCut({ cols: 2, rows: 1, width: CW, height: h, x: X0, y: top, tabSize: 0.16 }, j => j.pieces, [[[0.2, 0.05], [0.8, 0.05], [0.8, 0.95], [0.2, 0.95]], [[0.2, 0.05], [0.8, 0.05], [0.8, 0.95], [0.2, 0.95]]], 300, 10, 200);
  return frame({ ground: 'navyDeep', kicker: '', device: 'piece', src: `${GET} · link in bio`, body: `${title('Spread the word!', 104)}
    ${text(218, 44, 'MySpeedPuzzling is now fully on mobile.', { weight: 700 })}
    ${svg(FEED_H, jig.pieces.map((p, i) => `<path d="${p.d}" fill="${[CORAL, LILAC][i]}" stroke="${BG}" stroke-width="5" stroke-linejoin="round"/>`).join(''))}
    ${stage(top + h - 3, droid({ x: cx[0] - pw / 2, y: top + 34, w: pw, img: 'and-welcome' }) + device({ x: cx[1] - pw / 2, y: top + 34, w: pw, img: 'welcome' }))}
    ${playBadge(cx[0] - 150, 738, 300)}${badge(cx[1] - 134, 738, 267)}
    <div class="h-abs" data-qa-bg="${CORAL}" style="top:856px; background:${CORAL}; border-radius:14px; padding:24px 36px 26px; box-sizing:border-box"><p style="margin:0; font-size:52px; font-weight:800; line-height:1.08; color:${INK}">Know a puzzler with an Android phone? Send them this.</p></div>
    <p class="h-abs" data-qa-small style="left:${X0}px; width:${CW}px; top:1044px; margin:0; font-size:24px; line-height:1.25; font-weight:400; color:#a9b3c4">${LEGAL}</p>` });
}

/** The carousel; render inside activateVariant(HOUSE). */
export const androidSlides = (): string[] => [cover(), calendar(), lastPiece(), shortcuts({ src: SRC, icon: 'icon-santa.png', plus: 'Plus home screen widgets and notifications.' }), gentle(), spread()];

/** Launch Story: the link sticker goes into the empty band under the badge (posted by hand). */
export const androidStory = () => frame({ ground: 'navyDeep', kind: 'story', kicker: '', device: 'piece', src: GET, body: `<h1 class="h-title" style="top:216px; font-size:112px; line-height:1; letter-spacing:-0.025em; font-weight:800">Android puzzlers,<br><span style="color:var(--c-hot)">it’s your turn!</span></h1>
  ${stage(1290, droid({ x: 404, y: 606, w: 590, img: 'and-welcome', rot: -7 }) + svg(1290, robot({ cx: 270, cy: 1290 - 88, w: 430, rot: 4, hat: true })))}
  <div class="h-rule" style="top:1290px"></div>${playBadge(370, 1330, 340)}` });

export const androidAlt = (): string[] => [
  'Cover on an indigo and navy puzzle poster: Android puzzlers, it’s your turn! MySpeedPuzzling is now on Google Play. The green Android robot in a Santa hat looks up next to a phone with the app’s welcome screen: a wall of colourful puzzle covers and the line Your puzzles, all in one place. Get it at myspeedpuzzling.com/get-app.',
  'We said three weeks. It came the next day. A jigsaw calendar with one piece per day from 17 December to 6 January. The first piece, the 17th, is coral with the Android robot on it: approved. The last one, 6 January, is pink: what we expected. Our newsletter on Wednesday said Google’s approval can still take up to three weeks. On Thursday the app was out. Thank you to the 40 or so puzzlers who tested it first.',
  'The last piece is in. Three jigsaw pieces fit together: Website, iPhone and, with the robot on it, Android. One account, everywhere: sign in and your times, photos and collection are all there. New here? Look around first, no account needed.',
  'Hold the icon. Start the clock. Press and hold the app icon for four shortcuts, shown as a column of four puzzle pieces: Add time, Stopwatch, Scan (box after box into your library, members only) and Search. Plus home screen widgets and notifications.',
  'It’s still early. Please be gentle. A jigsaw of blue, purple and pink pieces with one coral piece, the one with the Android robot, sitting crooked. Found a crooked piece? Got an idea? We want both. In the app, tap the menu, then Send feedback. Or message us here.',
  'Spread the word! MySpeedPuzzling is now fully on mobile. An Android phone and an iPhone show the same app, each on its own jigsaw piece, and the two pieces lock together. Under them are the Google Play and App Store badges. Get it at myspeedpuzzling.com/get-app, link in bio. Know a puzzler with an Android phone? Send them this.',
].map(a => a.replace(/’/g, "'").replace(/[“”]/g, '"'));

export const androidCaption = () => [
  'Android puzzlers, the puzzle tracker app is yours too 🧩 MySpeedPuzzling is now on Google Play!',
  '',
  "On Wednesday our newsletter said Google's approval could take up to three more weeks. It came the next day, so we made it before Christmas after all 🎄",
  '',
  "It's the same account as on the website: sign in and your times, photos and collection are there. New here? You can look around without an account.",
  '',
  "It's still early, so please be gentle. If you find a bug, or know what would make the app better, tell us in the app (☰ → Send feedback) or message us here. We're happy about both.",
  '',
  'Spread the word: MSP is now fully on mobile, iPhone and Android. Link in bio. Who in your puzzle group has been waiting for this?',
  '',
  '#jigsawpuzzle #speedpuzzling #puzzletracker #myspeedpuzzling',
].join('\n');
