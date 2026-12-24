// Christmas wish (owner 2026-12-24): "merry christmas everyone, thank you for an amazing year … grateful for all supporters, for all
// ideas and feedback, we love you all". The pictures follow the website's Christmas window (a green tree cut into jigsaw pieces, coral
// sky, snow, cabins), done in the paper-cut look: scenes are AI stills (lab XW1, Z-Image Turbo), the tree is code (generator cuts).
//   1 cover   dusk, the tree waits for one coral piece with a heart;
//   2 gifts   "the best presents came from you": ideas, puzzles added, fixes, support (queries/christmas-thanks.sql);
//   3 night   the same village at night, the piece is in, the lights are on: "we love you all".
import type { QueryResult } from '../data/db.ts';
import { FEED_H, GROUNDS, W, f1, frameLogo, groundVars } from '../design/house.ts';
import { fmtInt } from '../design/page.ts';
import { generateJigsaw } from '../pieces/jigsaw.ts';

const SCENES = '/content/labs/XW1/plates';
const CORAL = '#ec726f', INK = '#222a38', HEART = 'M0 -9 C-9 -27 -36 -23 -36 -1 C-36 18 -13 30 0 42 C13 30 36 18 36 -1 C36 -23 9 -27 0 -9Z';

export interface ThanksSpec { ideas: number; built: number; added: number; fixes: number }
export function thanksSpec(q: QueryResult): ThanksSpec {
  const r = q.rows[0], n = (k: string) => { const v = Number(r[k]); if (!Number.isFinite(v) || v <= 0) throw new Error(`christmas-thanks: no ${k}`); return v; };
  return { ideas: n('ideas'), built: n('ideas_built'), added: n('puzzles_added'), fixes: n('fixes') };
}

// ------------------------------------------------------------------ the tree (units of the website's drawing: x 155–345, y 46–247)

const TIERS = [
  'M250 140C278 190 312 216 345 231C318 249 182 249 155 231C188 216 222 190 250 140Z',
  'M250 84C272 128 300 160 327 178C302 196 198 196 173 178C200 160 228 128 250 84Z',
  'M250 44C262 76 280 98 303 114C285 130 215 130 197 114C220 98 238 76 250 44Z',
];
/** Snow lying on the tips of each tier: white card, thick at the tip, thin towards the middle. */
const SNOW = [
  'M346 230.5C336 227 327 222 320 217C318 223 312 222 310 228C305 226 302 232 303 235C300 236 299 240 300 243C318 241 333 237 346 230.5Z',
  'M328 177.5C320 173 314 168 308 163C307 169 301 168 299 174C295 172 292 177 293 181C290 182 289 186 290 189.5C304 187 317 183 328 177.5Z',
  'M304 113.5C297 110 292 105 287 100C286 106 281 105 279 111C275 109 272 114 273 118C270 119 270 122 271 124.5C283 123 294 119 304 113.5Z',
];
const GREENS = ['#2a7a58', '#33896a', '#3f9a76'], NIGHT = ['#1f6149', '#277056', '#318166'];
const BAUBLES: Array<[number, number, string]> = [[232, 104, CORAL], [266, 90, '#ffd27a'], [214, 153, '#ffffff'], [240, 137, '#ffd27a'], [283, 158, CORAL], [212, 213, CORAL], [235, 176, '#ffffff'], [190, 224, '#ffd27a'], [304, 214, '#ffd27a'], [232, 232, '#ffffff']];
const LIGHTS: Array<[number, number]> = [[249, 70], [241, 86], [256, 104], [274, 110], [226, 128], [264, 126], [254, 150], [203, 168], [222, 172], [276, 141], [262, 176], [234, 202], [198, 206], [212, 233], [298, 200], [302, 230], [250, 240]];
const HOLE = { col: 3, row: 4 }, CUT = { cols: 6, rows: 6, width: 216, height: 216, x: 142, y: 50, seed: 12, tabSize: 0.22, jitter: 0.02 };

export function tree(o: { cx: number; base: number; k: number; night?: boolean; piece?: { dx: number; dy: number; rot: number; s?: number }; id: string }): string {
  const { k, id, night } = o, C = night ? NIGHT : GREENS;
  const jig = generateJigsaw(CUT);
  const hole = jig.pieces.find(p => p.col === HOLE.col && p.row === HOLE.row)!, hx = 142 + 36 * (HOLE.col + 0.5), hy = 50 + 36 * (HOLE.row + 0.5);
  const u = (px: number) => px / k; // px on the slide → drawing units
  const star = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6.4 : 14.5; return `${(250 + r * Math.cos(a)).toFixed(2)} ${(43 + r * Math.sin(a)).toFixed(2)}`; }).join('L');
  const shadow = (dx: number, dy: number, b: number, a: number) => `drop-shadow(${u(dx).toFixed(2)}px ${u(dy).toFixed(2)}px ${u(b).toFixed(2)}px rgba(12,24,30,${a}))`;
  const cut = `<path d="${jig.cuts}" fill="none" stroke="#ffffff" stroke-opacity="${night ? 0.13 : 0.24}" stroke-width="${u(3)}" transform="translate(${u(1.8)} ${u(1.8)})"/><path d="${jig.cuts}" fill="none" stroke="#06261d" stroke-opacity=".62" stroke-width="${u(3)}"/>`;
  const heartPiece = (inTree: boolean) => {
    const p = o.piece ?? { dx: 0, dy: 0, rot: 0 }, s = p.s ?? 1;
    return `<g transform="translate(${hx + (inTree ? 0 : p.dx)} ${hy + (inTree ? 0 : p.dy)}) rotate(${inTree ? 0 : p.rot}) scale(${inTree ? 1 : s}) translate(${-hx} ${-hy})" style="filter:${inTree ? shadow(1, 2, 3, 0.35) : `${shadow(4, 6, 5, 0.35)} ${shadow(12, 22, 26, 0.4)}`}">
      <g filter="url(#${id}-paper)"><path d="${hole.d}" fill="${night ? '#f27f7b' : CORAL}"/></g><path d="${hole.d}" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="${u(2)}"/>
      <path d="${HEART}" transform="translate(${hx} ${hy - 1}) scale(.22)" fill="#fff" style="filter:drop-shadow(0 1.5px 2px rgba(80,20,20,.4))"/></g>`;
  };
  return `<svg data-qa-bleed data-qa-overlap-ok aria-hidden="true" style="position:absolute; left:0; top:0; overflow:visible" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}">
  <defs>
    <filter id="${id}-paper" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.1 1.5" numOctaves="3" seed="7" result="n"/><feDiffuseLighting in="n" surfaceScale="0.2" diffuseConstant="1.13" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="62"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.02" k2="0" k3="0" k4="0" result="t"/><feComposite in="t" in2="SourceAlpha" operator="in"/></filter>
    <mask id="${id}-hole" maskUnits="userSpaceOnUse" x="100" y="0" width="300" height="300"><path fill="#fff" d="M100 0h300v300H100z"/><path d="${hole.d}" fill="#000"/></mask>
    <clipPath id="${id}-hc"><path d="${hole.d}"/></clipPath><clipPath id="${id}-all">${TIERS.map(d => `<path d="${d}"/>`).join('')}</clipPath>
    <radialGradient id="${id}-gl"><stop stop-color="#ffe9b0" stop-opacity="${night ? 0.85 : 0.75}"/><stop offset=".35" stop-color="#ffdf9a" stop-opacity=".32"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-halo"><stop stop-color="#ffe2a8" stop-opacity="${night ? 0.5 : 0.62}"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}-shade" x1="0" x2="1"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#04201a" stop-opacity=".28"/></linearGradient>
    <radialGradient id="${id}-gs"><stop stop-color="${night ? '#0a1430' : '#6b4152'}" stop-opacity="${night ? 0.6 : 0.42}"/><stop offset=".55" stop-color="${night ? '#0a1430' : '#6b4152'}" stop-opacity=".2"/><stop offset="1" stop-color="#6b4152" stop-opacity="0"/></radialGradient>
  </defs>
  <g transform="translate(${f1(o.cx)} ${f1(o.base)}) scale(${k}) translate(-250 -268)">
    <ellipse cx="250" cy="150" rx="175" ry="160" fill="url(#${id}-halo)"/>
    <ellipse cx="256" cy="267" rx="112" ry="13" fill="url(#${id}-gs)"/>
    <g filter="url(#${id}-paper)"><path d="M238 234H262L265 268H235Z" fill="#7c4a35"/></g><path d="M238 234H262L262.6 249Q250 251 237.4 249Z" fill="#1c0f0a" opacity=".45"/>
    <g mask="url(#${id}-hole)">
      ${TIERS.map((d, i) => `<g style="filter:${shadow(5, 9, 9, 0.42)}"><g filter="url(#${id}-paper)"><path d="${d}" fill="${C[i]}"/></g><path d="${d}" fill="url(#${id}-shade)"/></g>`).join('')}
      <g clip-path="url(#${id}-all)">${cut}</g>
      ${SNOW.map(d => ['', ' transform="translate(500 0) scale(-1 1)"'].map(t => `<g style="filter:${shadow(2, 4, 4, 0.34)}"><g filter="url(#${id}-paper)"><path d="${d}"${t} fill="${night ? '#e3e9f8' : '#ffffff'}"/></g></g>`).join('')).join('')}
    </g>
    ${o.piece ? `<g clip-path="url(#${id}-hc)"><path d="${hole.d}" fill="#123c31"/>${[14, 10, 6, 3].map(w => `<path d="${hole.d}" fill="none" stroke="#020d0a" stroke-width="${u(w * 2)}" stroke-opacity=".2" transform="translate(${u(w / 2)} ${u(w / 2)})"/>`).join('')}</g><path d="${hole.d}" fill="none" stroke="#c9f0dc" stroke-opacity=".6" stroke-width="${u(3)}"/>` : `<circle cx="${hx}" cy="${hy}" r="44" fill="url(#${id}-gl)"/>${heartPiece(true)}`}
    ${LIGHTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${night ? 11 : 7.5}" fill="url(#${id}-gl)"/><circle cx="${x}" cy="${y}" r="1.7" fill="#fff6dc"/>`).join('')}
    ${BAUBLES.map(([x, y, c]) => `<g style="filter:${shadow(2, 5, 4, 0.45)}"><path d="M${x} ${y - 8}v4" stroke="#fff3d6" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="5.6" fill="${c}" filter="url(#${id}-paper)"/></g>`).join('')}
    <circle cx="250" cy="43" r="${night ? 46 : 34}" fill="url(#${id}-gl)"/><g style="filter:${shadow(2, 5, 5, 0.4)}"><path d="M${star}Z" fill="#ffd57e" stroke="#ffd57e" stroke-width="2" stroke-linejoin="round" filter="url(#${id}-paper)"/></g>
    ${o.piece ? heartPiece(false) : ''}
  </g></svg>`;
}

const paperFilter = (id: string, freq: number, depth: number) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq} ${(freq * 1.38).toFixed(2)}" numOctaves="3" seed="7" result="n"/><feDiffuseLighting in="n" surfaceScale="${depth}" diffuseConstant="1.13" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="62"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.02" k2="0" k3="0" k4="0" result="t"/><feComposite in="t" in2="SourceAlpha" operator="in"/></filter>`;

// ------------------------------------------------------------------ slides

const scene = (file: string, bg: string, body: string, night: boolean) => `<div class="hf v-H4" style="${groundVars(GROUNDS.navyDeep)}; background:${bg}">
  <img src="${SCENES}/${file}" alt="" style="position:absolute; left:0; top:0; width:${W}px; height:${FEED_H}px; object-fit:cover">
  ${body}
  <footer class="h-foot" style="top:1200px"><span class="h-site" data-qa-bg="${night ? INK : '#ffffff'}" style="color:${night ? '#fff' : INK}">myspeedpuzzling.com</span>${frameLogo()}</footer></div>`;
const line = (top: number, size: number, t: string, o: { w?: number; color?: string; bg: string; lh?: number; ls?: string }) =>
  `<p data-qa-bg="${o.bg}" style="position:absolute; left:60px; width:960px; top:${top}px; margin:0; text-align:center; text-wrap:balance; font-size:${size}px; font-weight:${o.w ?? 800}; line-height:${o.lh ?? 1}; letter-spacing:${o.ls ?? '-0.02em'}; color:${o.color ?? '#fff'}">${t}</p>`;

/** Paper moon and small paper flakes (stars at night), kept clear of the words. */
const sky = (night: boolean) => { const id = night ? 'sn' : 'sd'; return `<svg data-qa-bleed aria-hidden="true" style="position:absolute; left:0; top:0" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}"><defs>${paperFilter(id, 0.34, 0.45)}<radialGradient id="${id}-m"><stop stop-color="#fff3cf" stop-opacity="${night ? 0.5 : 0.4}"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient></defs>
  <circle cx="905" cy="440" r="150" fill="url(#${id}-m)"/><g style="filter:drop-shadow(4px 8px 7px rgba(60,16,24,.35))"><circle cx="905" cy="440" r="52" fill="#fbeecb" filter="url(#${id})"/></g>
  ${[[70, 420, 6], [128, 520, 7], [262, 470, 5], [352, 418, 4], [408, 540, 5], [708, 432, 5], [672, 540, 4], [790, 548, 6], [1012, 372, 5], [1020, 560, 6], [60, 640, 5], [980, 690, 5], [40, 250, 5], [1036, 210, 5], [214, 600, 4], [800, 400, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" style="filter:drop-shadow(1px 2px 2px rgba(60,16,24,.35))"/>`).join('')}</svg>`; };

const cover = () => scene('dusk.png', '#e2645f', sky(false) + tree({ cx: 540, base: 1196, k: 3.2, id: 'a', piece: { dx: 101, dy: 5, rot: 14, s: 1.08 } })
  + line(76, 104, 'Merry Christmas,<br>puzzlers!', { bg: '#b8403f', lh: 0.98 }) + line(322, 48, 'Thank you for an amazing year.', { bg: '#b8403f', w: 600, ls: '0' }), false);

/** One present in the tree's paper: box, lid, ribbon and bow, with a white label card for the words. */
function present(o: { x: number; y: number; w: number; h: number; box: string; lid: string; ribbon: string; id: string }): string {
  const { x, y, w, h, id } = o, cx = x + w / 2, lid = 64, sh = (dy: number, b: number, a: number) => `filter:drop-shadow(${f1(dy * 0.5)}px ${dy}px ${b}px rgba(60,16,24,${a}))`;
  const loop = (m: number) => `<path transform="translate(${cx} ${y}) scale(${m} 1)" d="M0 0C10 -46 48 -92 92 -84C130 -76 122 -26 84 -10C56 0 24 4 0 0ZM22 -12C46 -10 82 -18 92 -38C98 -54 84 -62 68 -56C46 -48 30 -30 22 -12Z" fill-rule="evenodd" fill="${o.ribbon}"/>`;
  return `<g style="${sh(16, 16, 0.34)}"><g filter="url(#${id})"><rect x="${x + 12}" y="${y + lid - 6}" width="${w - 24}" height="${h - lid + 6}" rx="5" fill="${o.box}"/></g></g>
    <g filter="url(#${id})"><rect x="${cx - 25}" y="${y + lid - 6}" width="50" height="${h - lid + 6}" fill="${o.ribbon}"/></g>
    <g style="${sh(7, 6, 0.36)}"><g filter="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${lid}" rx="6" fill="${o.lid}"/><rect x="${cx - 25}" y="${y}" width="50" height="${lid}" fill="${o.ribbon}"/></g></g>
    <g style="${sh(6, 6, 0.36)}"><g filter="url(#${id})">${loop(1)}${loop(-1)}</g></g><g style="${sh(4, 4, 0.34)}"><g filter="url(#${id})"><rect x="${cx - 25}" y="${y - 30}" width="50" height="42" rx="13" fill="${o.ribbon}"/></g></g>
    <g style="${sh(6, 7, 0.3)}"><g filter="url(#${id})"><rect x="${x + 36}" y="${y + lid + 26}" width="${w - 72}" height="${h - lid - 56}" rx="9" fill="#ffffff"/></g></g>`;
}

/** The coral heart piece on its own (the same cut as in the tree), centred on (x, y). */
function loosePiece(x: number, y: number, k: number, rot: number, filter: string): string {
  const p = generateJigsaw(CUT).pieces.find(q => q.col === HOLE.col && q.row === HOLE.row)!, hx = 142 + 36 * (HOLE.col + 0.5), hy = 50 + 36 * (HOLE.row + 0.5);
  return `<g style="filter:drop-shadow(5px 9px 8px rgba(60,16,24,.42))"><g transform="translate(${x} ${y}) rotate(${rot}) scale(${k}) translate(${-hx} ${-hy})"><path d="${p.d}" fill="${CORAL}" filter="url(#${filter})"/><path d="${p.d}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/><path d="${HEART}" transform="translate(${hx} ${hy - 1}) scale(.22)" fill="#fff"/></g></g>`;
}

const presents = (s: ThanksSpec) => {
  const w = 430, h = 286, X = [88, 562], Y = [464, 878];
  const P = [
    { box: '#2b3757', lid: '#384870', ribbon: '#ffb0ab', big: `${fmtInt(s.ideas)} ideas`, small: `${fmtInt(s.built)} already built` },
    { box: '#2a7a58', lid: '#33896a', ribbon: '#ffffff', big: `${fmtInt(s.added)}`, small: 'puzzles added to the library' },
    { box: '#3f7fb4', lid: '#4f93cb', ribbon: '#ffffff', big: `${fmtInt(s.fixes)} fixes`, small: 'names, pictures, barcodes' },
    { box: '#efb653', lid: '#ffcb70', ribbon: '#2a7a58', big: 'Your support', small: 'keeps MSP running. Thank you!' },
  ];
  const at = (i: number) => ({ x: X[i % 2], y: Y[i >> 1] });
  const art = `<svg data-qa-bleed data-qa-overlap-ok aria-hidden="true" style="position:absolute; left:0; top:0; overflow:visible" width="${W}" height="${FEED_H}" viewBox="0 0 ${W} ${FEED_H}"><defs>${paperFilter('g-paper', 0.34, 0.45)}${paperFilter('p-paper', 1.1, 0.2)}</defs>${[[940, "M-10 960C150 880 330 900 540 970S900 1010 1090 900V1360H-10Z", "#f3b3a3"], [0, "M-10 1120C200 1040 420 1060 620 1110S960 1130 1090 1070V1360H-10Z", "#f6f3f6"]].map(([, d, c]) => `<g style="filter:drop-shadow(0 -5px 9px rgba(110,40,44,.28))"><path d="${d}" fill="${c}" filter="url(#g-paper)"/></g>`).join('')}${P.map((p, i) => present({ ...at(i), w, h, box: p.box, lid: p.lid, ribbon: p.ribbon, id: 'g-paper' })).join('')}${loosePiece(944, 890, 3.1, 14, 'p-paper')}</svg>`;
  const words = P.map((p, i) => { const { x, y } = at(i); return `<div data-qa-bg="#ffffff" style="position:absolute; left:${x + 42}px; top:${y + 90}px; width:${w - 84}px; height:${h - 120}px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; text-align:center; color:${INK}"><p style="margin:0; font-size:${p.big.length > 11 ? 50 : 60}px; font-weight:800; line-height:1; letter-spacing:-0.02em; white-space:nowrap">${p.big}</p><p style="margin:0; font-size:32px; font-weight:500; line-height:1.15; text-wrap:balance">${p.small}</p></div>`; }).join('');
  return scene('gifts.png', '#e2645f', art + words + line(76, 100, 'The best presents<br>came from you.', { bg: '#b8403f', lh: 1 }) + line(302, 42, 'Your gifts to MySpeedPuzzling in 2026', { bg: '#b8403f', w: 600, ls: '0' }), false);
};

const night = () => scene('night.png', '#1b2747', sky(true) + tree({ cx: 540, base: 1196, k: 3.2, id: 'n', night: true })
  + line(76, 124, 'We love you all.', { bg: '#1b2747' }) + line(228, 46, 'Thank you for every idea, every message<br>and for being here with us.', { bg: '#1b2747', w: 600, ls: '0', lh: 1.25 }), true);

export const christmasSlides = (s: ThanksSpec): string[] => [cover(), presents(s), night()];

export const christmasAlt = (s: ThanksSpec): string[] => [
  'Merry Christmas, puzzlers! Thank you for an amazing year. A paper-cut snowy village at dusk under a coral sky. In the middle stands a Christmas tree cut into jigsaw pieces, with snow, baubles, lights and a star. One piece is missing: a coral one with a white heart, floating beside the tree.',
  `The best presents came from you: your gifts to MySpeedPuzzling in 2026. Four wrapped paper presents with labels: ${fmtInt(s.ideas)} ideas, ${fmtInt(s.built)} already built; ${fmtInt(s.added)} puzzles added to the library; ${fmtInt(s.fixes)} fixes to names, pictures and barcodes; and your support keeps MSP running, thank you! The coral heart piece sits on that last present.`,
  'We love you all. Thank you for every idea, every message and for being here with us. The same village at night: the coral piece with the heart is now in the jigsaw tree and all its lights are on.',
];

export const christmasCaption = (s: ThanksSpec) => [
  'Merry Christmas, puzzlers! 🎄 Thank you for an amazing year of jigsaw puzzles with us.',
  '',
  `The best presents came from you. In 2026 you sent us ${fmtInt(s.ideas)} ideas (${fmtInt(s.built)} are already built), added ${fmtInt(s.added)} puzzles to the library and sent in ${fmtInt(s.fixes)} fixes to names, pictures and barcodes. And to everyone who supports us with a membership: you keep MySpeedPuzzling running.`,
  '',
  'Thank you for all of it, the feedback and the kind messages too. We love you all ❤️ Have a warm, cosy Christmas, and may every box have all its pieces.',
  '',
  'Did you find a puzzle under the tree? Show us which one 🧩',
  '',
  '#jigsawpuzzle #speedpuzzling #christmaspuzzle #myspeedpuzzling',
].join('\n');
