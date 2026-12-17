// FB1: pictures for the owner's post in a big Facebook puzzle group (owner 2026-12-17: 200-300 thousand puzzlers, mostly not speed
// puzzlers; both apps are out). The owner posts by hand, openly as the maker. No store badges and no address on the pictures.
//
//   node lab/facebook-launch/run.ts       # renders content/labs/FB1 (1440 x 1800 JPEG)
//
// F1 (left out of the recommendation: only 380 of the days are lit, which works against "days and nights") "1151 pieces": one piece per day from the app's first commit (24 Oct 2023) to today, the last spot left open for tomorrow. A piece is
//    lit when the app repo has a commit that day, coral when one was made between 22:00 and 5:00 (real git history, no estimates).
// F3 (the first picture; owner: catchy, the app on screen, collection + yearly stats): the yearly statistics on an iPhone (store capture, the
//    account agreed for the store) in front of the collection on an Android phone (the owners' own, Grandma is made up), under a question
//    anybody can answer in the comments. No licensed puzzle pictures in the collection.
// F2 three real Android screens (store captures: the owners' own account, made-up borrowers), whole phones, one everyday question each.
//    Rules from the store art (owner 2026-12-14): whole phones, no 3D props, no jigsaw pattern behind an app screen.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { GROUNDS, HOUSE, HOUSE_CSS, W, activateVariant, f1, groundVars } from '../../src/design/house.ts';
import { fmtInt, page } from '../../src/design/page.ts';
import { generateJigsaw } from '../../src/pieces/jigsaw.ts';
import { createRenderer } from '../../src/render/render.ts';
import { ROOT } from '../../src/render/server.ts';

const DIR = join(ROOT, 'content/labs/FB1'), ART = '/content/labs/FB1', APP = join(ROOT, '../speedpuzzling.cz');
mkdirSync(DIR, { recursive: true });
activateVariant(HOUSE);
const CORAL = '#ec726f', LILAC = '#97a5f9', DARK = '#323d50', BG = GROUNDS.navyDeep.bg, H = 1350;
const text = (x: number, y: number, w: number, px: number, html: string, o: { weight?: number; color?: string; lh?: number; align?: string } = {}) =>
  `<p style="position:absolute; left:${x}px; top:${y}px; width:${w}px; margin:0; font-size:${px}px; font-weight:${o.weight ?? 500}; line-height:${o.lh ?? 1.2}; color:${o.color ?? '#fff'}; text-align:${o.align ?? 'left'}">${html}</p>`;
const sheet = (bg: string, body: string) => `<div class="hf v-H4" style="${groundVars(GROUNDS.navyDeep)}; width:${W}px; height:${H}px; background:${bg}">${body}</div>`;

// ---------------------------------------------------------------- F1
const START = Date.UTC(2023, 9, 24), DAY = 86_400_000, END = Date.parse('2026-12-17T00:00:00Z');
const total = (END - START) / DAY + 1, COLS = 36, ROWS = 32;
if (total !== COLS * ROWS - 1) throw new Error(`${total} days don't fill ${COLS} x ${ROWS} but one`);
const log = execFileSync('git', ['-C', APP, 'log', 'origin/main', '--no-merges', '--format=%ad', '--date=format:%Y-%m-%d %H'], { encoding: 'utf8' }).trim().split('\n');
const lit = new Map<number, boolean>();
for (const l of log) {
  const i = (Date.parse(l.slice(0, 10) + 'T00:00:00Z') - START) / DAY, h = +l.slice(11, 13);
  if (i >= 0 && i < total) lit.set(i, (lit.get(i) ?? false) || h >= 22 || h < 5);
}
const nights = [...lit.values()].filter(Boolean).length;
console.log(`days ${total}, worked ${lit.size}, after 22:00 ${nights}`);

function days() {
  const cell = 27.5, x = (W - COLS * cell) / 2, y = 322;
  const jig = generateJigsaw({ cols: COLS, rows: ROWS, width: COLS * cell, height: ROWS * cell, x, y, seed: 7, tabSize: 0.24, jitter: 0.03 });
  const body = jig.pieces.map((p, i) => i >= total - 1 ? '' : `<path d="${p.d}" fill="${lit.get(i) === undefined ? DARK : lit.get(i) ? CORAL : LILAC}" stroke="${BG}" stroke-width="1.6"/>`).join('');
  const last = jig.pieces[total - 1], open = jig.pieces[total], cx = x + (last.col + 0.5) * cell, cy = y + (last.row + 0.5) * cell;
  const key = (kx: number, fill: string, label: string) => `<rect x="${kx}" y="1251" width="30" height="30" rx="7" fill="${fill}"/><text x="${kx + 44}" y="1277" style="font-size:31px; font-weight:600; fill:#fff">${label}</text>`;
  return sheet(GROUNDS.navyDeep.depth, `${text(45, 52, 990, 88, `A ${fmtInt(total)}-piece puzzle.`, { weight: 800, lh: 1.02 })}
    ${text(45, 156, 990, 42, 'One piece for every day since my wife and I started building something for puzzlers. Tonight the last one went in.', { weight: 500, lh: 1.25 })}
    <svg data-qa-bleed data-qa-overlap-ok width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute; left:0; top:0" aria-hidden="true">${body}
      <path d="${open.d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-dasharray="4 3"/><path d="${last.d}" fill="#0f141d"/>
      <g transform="translate(${f1(cx - 92)} ${f1(cy - 84)}) rotate(-12) scale(4.4) translate(${f1(-cx)} ${f1(-cy)})"><path d="${last.d}" fill="#060a10" opacity=".6" transform="translate(1.6 3.2)"/><path d="${last.d}" fill="${CORAL}" stroke="#fff" stroke-width="1"/></g>
      ${key(45, LILAC, 'worked on it')}${key(318, CORAL, 'still at it after 10 pm')}${key(746, DARK, 'a day off from it')}</svg>`);
}

// ---------------------------------------------------------------- F2
const CORALS = 'linear-gradient(170deg, #fe6f69 0%, #f7647a 100%)';
const WAVES = `<svg data-qa-bleed data-qa-overlap-ok width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute; left:0; top:0" aria-hidden="true"><path d="M0 470 C250 380 420 600 700 500 S1000 400 1080 450 V1350 H0Z" fill="#f2608a" opacity=".55"/><path d="M0 760 C300 650 480 880 760 780 S1010 700 1080 730 V1350 H0Z" fill="#b25fd0" opacity=".6"/><path d="M0 1060 C260 960 520 1160 800 1060 S1020 1000 1080 1020 V1350 H0Z" fill="#5f6fe6" opacity=".75"/></svg>`;
function phone(x: number, y: number, w: number, img: string, shift = 0) {
  const b = Math.round(w * 0.028), sw = w - 2 * b, sh = sw * 2400 / 1080, r = w * 0.1;
  return `<div data-qa-bleed data-qa-overlap-ok aria-hidden="true" style="position:absolute; left:${x}px; top:${y + shift}px; width:${w}px; height:${f1(sh + 2 * b)}px; border-radius:${f1(r)}px; background:#0f141d; box-shadow:0 22px 50px -6px rgba(20,12,50,.55)"><div style="position:absolute; left:${b}px; top:${b}px; width:${sw}px; height:${f1(sh)}px; border-radius:${f1(r - b)}px; overflow:hidden; background:#fff"><img src="${ART}/cap/${img}.png" alt="" style="width:${sw}px; height:${f1(sh)}px; display:block"><div style="position:absolute; left:${f1(sw * 0.474)}px; top:${f1(sw * 0.035)}px; width:${f1(sw * 0.052)}px; height:${f1(sw * 0.052)}px; border-radius:50%; background:#0f141d"></div></div></div>`;
}
function questions() {
  const w = 316, gap = 24, x0 = (W - 3 * w - 2 * gap) / 2, y = 480;
  const Q: Array<[string, string]> = [['Who has my puzzle?', 'lent'], ['Which one is next?', 'picker'], ['Can I finish it tonight?', 'prediction']];
  return sheet(CORALS, `${WAVES}${text(45, 56, 990, 84, 'Three questions every puzzler asks.', { weight: 800, lh: 1.04 })}
    ${Q.map(([q, img], i) => text(x0 + i * (w + gap), 356, w, 42, q, { weight: 800, lh: 1.12, align: 'center' }) + phone(x0 + i * (w + gap), y, w, img)).join('')}
    ${text(45, 1242, 990, 38, 'MySpeedPuzzling, for relax and speed puzzlers.', { weight: 600, align: 'center' })}`);
}

// ---------------------------------------------------------------- F3
function iphone(x: number, y: number, w: number, img: string, rot = 0) {
  const b = Math.round(w * 0.026), sw = w - 2 * b, sh = sw * 2868 / 1320, r = w * 0.155;
  return `<div data-qa-bleed data-qa-overlap-ok aria-hidden="true" style="position:absolute; left:${x}px; top:${y}px; width:${w}px; height:${f1(sh + 2 * b)}px; border-radius:${f1(r)}px; background:#0f141d; transform:rotate(${rot}deg); box-shadow:0 30px 70px -8px rgba(40,10,50,.6)"><div style="position:absolute; left:${b}px; top:${b}px; width:${sw}px; height:${f1(sh)}px; border-radius:${f1(r - b)}px; overflow:hidden; background:#fff"><img src="${ART}/cap/${img}.png" alt="" style="width:${sw}px; height:${f1(sh)}px; display:block"><div style="position:absolute; left:${f1(sw * 0.36)}px; top:${f1(sw * 0.028)}px; width:${f1(sw * 0.28)}px; height:${f1(sw * 0.083)}px; border-radius:99px; background:#0f141d"></div></div></div>`;
}
function year(title: string, sub: string, lang = '') {
  return sheet(CORALS, `${WAVES}
    ${text(45, 46, 1000, 114, title, { weight: 800, lh: 1.0 })}
    ${text(45, 292, 990, 43, sub, { weight: 600 })}
    ${phone(34, lang ? 480 : 462, 500, `collection${lang}`)}${iphone(452, lang ? 394 : 378, 588, `year${lang}`)}`);
}

const r = await createRenderer(DIR);
try {
  for (const [id, html] of [['F3', year('How many pieces<br>this year?', 'Your puzzle year and your whole collection.')], ['F3-cs', year('Kolik dílků<br>letos?', 'Celý puzzle rok a celá sbírka v jedné aplikaci.', '-cs')], ['F1', days()], ['F2', questions()]] as const) {
    const res = await r.render({ id, html: page(html, { css: HOUSE_CSS, title: `FB1 ${id}` }) });
    console.log(id, res.qa.errors.length ? `ERRORS ${res.qa.errors.join(' | ')}` : 'ok');
  }
} finally { await r.close(); activateVariant(undefined); }
