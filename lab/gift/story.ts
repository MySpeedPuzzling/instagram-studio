// GV1 Story for the gift voucher Reel: the owner posts it by hand the evening the Reel goes out, with a link sticker to
// the gift page (sticker Stories stay manual). It carries nothing the Reel and caption don't: the four colours with
// our playful types, the lengths and the starting price, and room for the link sticker. Also writes a guide image
// with the sticker's place drawn in.
//
//   node lab/gift/story.ts
import { join } from 'node:path';
import { HOUSE, HOUSE_CSS, STICKER_STORY_SAFE, X0, f1, frame, activateVariant } from '../../src/design/house.ts';
import { escapeHtml as h, page } from '../../src/design/page.ts';
import { GIFT, reelGiftData, type ReelGiftSpec } from '../../src/posts/reel-gift.ts';
import { card, cardCss } from '../../src/motion/reel-gift.ts';
import { createRenderer } from '../../src/render/render.ts';
import { metered } from '../../src/render/meter.ts';
import { ROOT } from '../../src/render/server.ts';
import { execFileSync } from 'node:child_process';

const LAB = 'GV1';
const DIR = join(ROOT, 'content/labs', LAB);
const A = (f: string) => `/content/labs/${LAB}/assets/${f}`;
const { data } = reelGiftData({ fresh: false });
const spec = { ...data, plates: {} as ReelGiftSpec['plates'], card: { bg: [A('v1.png'), A('v2.png'), A('v3.png'), A('v4.png')], lazyDog: A('lazy_dog.ttf'), courier: A('CourierPrime-Bold.ttf'), qr: A('qr-gift.svg') } } as ReelGiftSpec;

// card() places a 760 px card centred at (524, 930); each copy is moved and scaled from there
const K = 0.58, CX = 540, XS = [CX - 236, CX + 236], YS = [830, 1160], CH = 760 * 1487 / 3455 * K;
const cards = [0, 1, 2, 3].map(i => {
  const dx = XS[i % 2] - 524, dy = YS[Math.floor(i / 2)] - 930;
  return `<div style="position:absolute; inset:0; transform-origin:524px 930px; transform: translate(${dx}px, ${dy}px) scale(${K}) rotate(${[-3, 2, 2, -2][i]}deg)" data-qa-ignore>${card(i, spec, GIFT.months[i]).replace(' data-qa-ignore', '')}</div>`
    + `<p class="gs-type" style="left:${f1(XS[i % 2] - 220)}px; top:${f1(YS[Math.floor(i / 2)] + CH / 2 + 22)}px">For the ${h(GIFT.types[i].toLowerCase())}</p>`;
}).join('');

const body = `
  <p class="gs-line" style="top:470px">The present a puzzler</p>
  <p class="gs-line hot" style="top:562px">can't guess</p>
  ${cards}
  <p class="gs-sub" style="top:1395px">MySpeedPuzzling gift vouchers</p>
  <p class="gs-sub soft" style="top:1455px">3, 6, 9 or 12 months · from €${GIFT.eur[3]}</p>`;
const css = cardCss(spec) + `
.gv-card { visibility: visible !important; opacity: 1 !important; }
.gs-line { position: absolute; left: ${X0}px; width: ${1080 - 2 * X0}px; margin: 0; text-align: center; font-size: 84px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: var(--g-ink); white-space: nowrap; }
.gs-line.hot { color: var(--g-hot); }
.gs-type { position: absolute; width: 440px; margin: 0; text-align: center; font-size: 38px; font-weight: 700; color: var(--g-ink); white-space: nowrap; }
.gs-sub { position: absolute; left: ${X0}px; width: ${1080 - 2 * X0}px; margin: 0; text-align: center; font-size: 46px; font-weight: 700; color: var(--g-ink); }
.gs-sub.soft { font-weight: 600; color: var(--g-soft); }
`;
activateVariant(HOUSE);
const html = frame({ ground: 'navy', kind: 'story', kicker: 'Gift a voucher', device: HOUSE.device, src: '', rows: { headTop: 300 }, masthead: true, body });
activateVariant(undefined);

const renderer = await createRenderer(DIR);
try {
  await metered(join(DIR, 'runs.jsonl'), { lab: LAB, run_id: `${LAB}-story-${Date.now()}`, posts: 1, slides: 1, engine: 'playwright/chromium' }, async () => {
    const r = await renderer.render({ id: `${LAB}-story`, html: page(html, { frame: 'story', css: HOUSE_CSS + css, title: `${LAB} story` }), frame: 'story', safe: STICKER_STORY_SAFE });
    for (const e of r.qa.errors) console.log(`  ERROR: ${e}`);
    for (const w of r.qa.warnings ?? []) console.log(`  warn: ${w}`);
    console.log(`story: ${r.jpg}`);
    // guide: where the link sticker goes (y ~1450–1620, centred), drawn on a copy
    const guide = r.jpg.replace(/\.jpg$/, '-sticker-guide.jpg');
    const k = Number(execFileSync('magick', ['identify', '-format', '%w', r.jpg], { encoding: 'utf8' })) / 1080, q = (n: number) => Math.round(n * k);
    execFileSync('magick', [r.jpg, '-fill', 'none', '-stroke', '#ffb0ab', '-strokewidth', String(q(6)), '-draw', `roundrectangle ${q(290)},${q(1555)} ${q(790)},${q(1695)} ${q(40)},${q(40)}`,
      '-fill', '#ffb0ab', '-stroke', 'none', '-pointsize', String(q(38)), '-gravity', 'NorthWest', '-annotate', `+${q(400)}+${q(1705)}`, 'link sticker here', guide]);
    console.log(`guide: ${guide}`);
  });
} finally { await renderer.close(); }
