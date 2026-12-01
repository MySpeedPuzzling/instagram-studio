// Story "Android puzzlers, test our app" (owner 2026-12-02): MySpeedPuzzling is becoming an Android app (the website in a
// native shell, Google Play closed testing) and needs 15+ testers who keep it installed for 14 days (Google's rule for
// a personal developer account: 12 testers × 14 days; the app team aims for 15–20). Facts from the app sessions
// (branch mobile-apps, docs/features/mobile-apps): Android 9+, the e-mail of the tester's Google Play account, iPhone
// "coming too". Never promised: features beyond the website, push, offline, a native scanner, membership in the app,
// rewards, dates. No app screens exist yet, so the phone shows a 3 × 5 jigsaw: one piece per tester.
// Format like the spreadsheets Story: a call to action (DM / reply or e-mail), no sticker, published by the API.
// The e-mail address comes from the gitignored content/contact.json.
import { GROUNDS, f1, frame, type Variant } from '../design/house.ts';
import { escapeHtml as h } from '../design/page.ts';
import { generateJigsaw } from '../pieces/jigsaw.ts';
import { contactEmail } from './story-spreadsheets.ts';

/** Phone geometry (frame px). The screen holds a COLS × ROWS jigsaw of square cells (house rule: cells ~square). */
export const PHONE = { x: 96, y: 650, w: 400, h: 676, bezel: 20, top: 46, cell: 112, cols: 3, rows: 5 } as const;
export const TESTERS = PHONE.cols * PHONE.rows; // 15
/** Brand colours only (no white piece); no two neighbours share a colour, and the coral "you" piece has no coral neighbour. */
const COLOURS = ['#ec726f', '#69b3fe', '#ffb0ab', '#97a5f9', '#ffb0ab', '#69b3fe', '#69b3fe', '#ec726f', '#97a5f9', '#ec726f', '#97a5f9', '#ffb0ab', '#ffb0ab', '#69b3fe', '#ec726f'];
/** The empty slot: the reader's piece ("you") hovers above it on every frame (reviewers, 2 Dec: a finished puzzle
 *  next to "15 testers wanted" read as "already full"). */
export const YOU = 7; // the centre piece, its knobs point outward (a piece with notches on both sides read as torn)
/** Order the other pieces arrive in the Story (a shuffled fill, like testers joining). */
export const ARRIVAL = [0, 11, 4, 13, 2, 9, 14, 1, 10, 6, 12, 3, 8, 5];

function phone(): string {
  const P = PHONE;
  const sw = P.cols * P.cell, sh = P.rows * P.cell;
  const sx = P.x + (P.w - sw) / 2, sy = P.y + P.top;
  const jig = generateJigsaw({ cols: P.cols, rows: P.rows, width: sw, height: sh, seed: 12, tabSize: 0.24, jitter: 0.03 });
  // empty slots under the pieces (seen only while the Story's pieces are out): the gaps testers fill
  const slots = jig.pieces.map(p => `<path d="${p.d}" fill="#273041" stroke="#8b95aa" stroke-width="4" stroke-dasharray="12 10" stroke-linejoin="round"/>`).join('');
  const pieces = jig.pieces.filter((_, i) => i !== YOU).map((p) => { const i = jig.pieces.indexOf(p); return `<path class="at-pc" id="at-pc-${i}" d="${p.d}" fill="${COLOURS[i]}" stroke="#1d2431" stroke-width="5" stroke-linejoin="round"/>`; }).join('');
  // the reader's piece: lifted out of its slot, tilted, with a shadow and the word "you"
  // (its neighbours are indigo and sky, so the coral piece stands out; the label sits on the cell centre, not the bbox's)
  const y = jig.pieces[YOU], cx = (y.col + 0.5) * P.cell, cy = (y.row + 0.5) * P.cell;
  const you = `<g id="at-you-pos" transform="translate(6 -58) rotate(-9 ${f1(cx)} ${f1(cy)}) translate(${f1(cx)} ${f1(cy)}) scale(1.14) translate(${f1(-cx)} ${f1(-cy)})"><g id="at-you">
      <path d="${y.d}" fill="#141a25" transform="translate(8 22)"/>
      <path d="${y.d}" fill="#ec726f" stroke="#1d2431" stroke-width="5" stroke-linejoin="round"/>
      <text x="${f1(cx)}" y="${f1(cy + 12)}" text-anchor="middle" style="font-size:36px; font-weight:800; fill:#1d2433">you</text></g></g>`;
  return `<div class="at-phone" aria-hidden="true" style="position:absolute; left:${P.x}px; top:${P.y}px; width:${P.w}px; height:${P.h}px; border-radius:56px; background:#3d475b; box-shadow:0 30px 60px -20px rgba(8,12,20,.7), inset 0 0 0 3px #5a6479"></div>
    <div aria-hidden="true" style="position:absolute; left:${P.x + P.bezel}px; top:${P.y + P.bezel}px; width:${P.w - 2 * P.bezel}px; height:${P.h - 2 * P.bezel}px; border-radius:40px; background:#1d2431"></div>
    <div aria-hidden="true" style="position:absolute; left:${P.x + P.w / 2 - 9}px; top:${P.y + 22}px; width:18px; height:18px; border-radius:50%; background:#3d475b"></div>
    <div aria-hidden="true" style="position:absolute; left:${P.x + P.w / 2 - 50}px; top:${P.y + P.h - 26}px; width:100px; height:6px; border-radius:3px; background:#5a6479"></div>
    <svg width="${sw}" height="${sh}" viewBox="0 0 ${sw} ${sh}" style="position:absolute; left:${f1(sx)}px; top:${f1(sy)}px; overflow:visible" aria-hidden="true">${slots}${pieces}${you}</svg>`;
}

/** The two numbers in the right column: big coral figure, white label under it. */
function stat(id: string, v: string, label: string, top: number, size = 200): string {
  const g = GROUNDS.navyDeep, x = 556;
  return `<p id="${id}" class="h-big hot" style="position:absolute; left:${x}px; top:${top}px; font-size:${size}px">${h(v)}</p>
    <p class="h-abs" style="left:${x + 4}px; width:${992 - x}px; top:${top + Math.round(size * 0.98)}px; margin:0; font-size:44px; font-weight:700; line-height:1.15; color:${g.ink}">${h(label)}</p>`;
}

/** The call to action on a coral band: reply (= a DM) with the Google Play e-mail, or e-mail it. */
function cta(top: number, email: string): string {
  const bg = GROUNDS.coral.bg;
  return `<div id="at-cta" class="h-abs" data-qa-bg="${bg}" style="top:${top}px; background:${bg}; border-radius:14px; padding:28px 32px 30px; box-sizing:border-box; text-align:center">
    <p style="margin:0; font-size:56px; font-weight:800; line-height:1.1; color:#1d2433">Reply to this Story</p>
    <p style="margin:8px 0 0; font-size:38px; font-weight:600; line-height:1.2; color:#1d2433; white-space:nowrap">with the e-mail of your Google Play account</p>
    <p style="margin:10px 0 0; font-size:36px; font-weight:500; line-height:1.25; color:#1d2433">or send it to <b>${h(email)}</b></p>
  </div>`;
}

export function androidTestersStory(v: Variant, email = contactEmail()): string {
  const g = GROUNDS.navyDeep;
  return frame({
    ground: 'navyDeep', kind: 'story', kicker: 'Android testers wanted', device: v.device, src: 'iPhone app coming too',
    body: `
      <h1 class="h-title" style="top:222px; font-size:96px; line-height:1.02; font-weight:800; letter-spacing:-0.01em">Android puzzlers,</h1>
      <p class="h-abs" style="top:324px; margin:0; font-size:136px; font-weight:800; line-height:1; letter-spacing:-0.02em; color:${g.hot}">test our app</p>
      <p class="h-abs h-lead" style="top:490px; margin:0; font-size:42px; color:${g.soft}">MySpeedPuzzling is getting an Android app. Help us test it before it goes on Google Play.</p>
      ${phone()}
      ${stat('at-n15', `${TESTERS}+`, 'testers needed', 664)}
      ${stat('at-n14', '14', 'days with the app installed', 968, 140)}
      <p class="h-abs" style="left:560px; width:432px; top:1226px; margin:0; font-size:38px; line-height:1.2; color:${g.soft}">Android 9 or newer</p>
      ${cta(1366, email)}`,
  });
}
