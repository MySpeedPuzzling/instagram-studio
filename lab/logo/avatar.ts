// Instagram profile picture with the Santa hat logo, centred for the round crop, on three grounds: plain white, the app
// icon's "prism" gloss (ported from the app repo, tools/store-assets/icon/build_icons.py) and prism with a glass highlight.
// Drawn with librsvg (sharp): Chromium flattens this file's curves into visible straight segments at this size.
// Run: node lab/logo/avatar.ts   -> content/labs/AV1/ (gitignored)
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const OUT = 'content/labs/AV1';
const SIZE = 2160;
const FILL = 0.9; // furthest ink from the centre, as a share of the circle's radius
const BODY = 0.6; // 0 = centre of the drawing with its speed lines, 1 = centre of the clock itself
const CLOCK_X = 0.5535; // the clock's centre as a share of the artwork's width

const svg = readFileSync('assets/brand/speedpuzzling-logo-santa-outline.svg', 'utf8').replace(/<\?xml.*?\?>/, '');
const [, , vw, vh] = svg.match(/viewBox="([^"]+)"/)![1].trim().split(/\s+/).map(Number);

mkdirSync(OUT, { recursive: true });
type Look = 'white' | 'prism' | 'glass';
const LOGO = svg.replace(/\sfilter="url\(#msp-outline\)"/, ''); // no white sticker edge, as on the app icon

/** The ground and whether the logo casts a shadow on it. The numbers are the app icon's, in its 1024 space; the tint runs
 *  from edge to edge of the circle instead of corner to corner, because the round crop cuts the corners (the colour) off. */
function look(l: Look): { defs: string; ground: string; shadow: boolean } {
  if (l === 'white') return { defs: '', ground: '<rect width="1024" height="1024" fill="#fff"/>', shadow: false };
  const r = 512 * Math.SQRT1_2;
  const defs = `<linearGradient id="av-g" gradientUnits="userSpaceOnUse" x1="${512 - r}" y1="${512 - r}" x2="${512 + r}" y2="${512 + r}">
      <stop offset="0" stop-color="#FFD3DC"/><stop offset=".5" stop-color="#D2F1F8"/><stop offset="1" stop-color="#DCCBFF"/></linearGradient>
    <radialGradient id="av-sheen" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <filter id="av-shadow" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 .173 0 0 0 0 .212 0 0 0 0 .475 0 0 0 .18 0"/><feGaussianBlur stdDeviation="16"/></filter>`;
  const ground = '<rect width="1024" height="1024" fill="url(#av-g)"/><ellipse cx="512" cy="-120" rx="820" ry="640" fill="url(#av-sheen)"/>';
  if (l === 'prism') return { defs, ground, shadow: true };
  // Glass: a lens of light along the circle's top left edge, a thin one opposite, and a bright rim.
  return {
    defs: `${defs}<linearGradient id="av-spec" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="av-m"><rect width="1024" height="1024" fill="#000"/><circle cx="512" cy="512" r="488" fill="#fff"/><circle cx="572" cy="590" r="520" fill="#000"/></mask>
      <mask id="av-n"><rect width="1024" height="1024" fill="#000"/><circle cx="512" cy="512" r="488" fill="#fff"/><circle cx="490" cy="484" r="486" fill="#000"/></mask>
      <filter id="av-in" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="22"/></filter>`,
    ground: `${ground}<circle cx="512" cy="512" r="528" fill="none" stroke="#6A5FC0" stroke-opacity=".38" stroke-width="64" filter="url(#av-in)"/>
      <rect width="1024" height="1024" fill="url(#av-spec)" mask="url(#av-m)"/><rect width="1024" height="1024" fill="#fff" fill-opacity=".7" mask="url(#av-n)"/>`,
    shadow: true,
  };
}

/** The logo `w` px wide with its corner at x, y on a SIZE square, drawn at twice the size and scaled down. */
const draw = async (w: number, x: number, y: number, l: Look = 'white') => {
  const { defs, ground, shadow } = look(l);
  const u = SIZE / 1024;
  const logo = LOGO.replace(/<svg([^>]*?)\swidth="[^"]+"\sheight="[^"]+"/, `<svg$1 x="${x / u}" y="${y / u}" width="${w / u}" height="${(w * vh) / vw / u}"`);
  const page = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${SIZE * 2}" height="${SIZE * 2}" viewBox="0 0 1024 1024">
    <defs>${defs}</defs>${ground}${shadow ? `<g transform="translate(0 14)"><g filter="url(#av-shadow)">${logo}</g></g>` : ''}${logo}</svg>`;
  const big = await sharp(Buffer.from(page), { limitInputPixels: false, unlimited: true }).png().toBuffer();
  return sharp(big).resize(SIZE, SIZE, { kernel: 'lanczos3' }).removeAlpha().png().toBuffer();
};

// Measure the ink (everything that isn't white) on a first render at a known width.
const W0 = 1500;
const probe = await sharp(await draw(W0, 0, 0)).removeAlpha().raw().toBuffer();
const ink: [number, number][] = [];
for (let y = 0; y < SIZE; y += 2)
  for (let x = 0; x < SIZE; x += 2) {
    const o = (y * SIZE + x) * 3;
    if (Math.min(probe[o], probe[o + 1], probe[o + 2]) < 200) ink.push([x, y]);
  }
const reach = (cx: number, cy: number) => ink.reduce((m, [x, y]) => Math.max(m, Math.hypot(x - cx, y - cy)), 0);
const xs = ink.map((p) => p[0]);
const boxX = (xs.reduce((a, b) => Math.min(a, b)) + xs.reduce((a, b) => Math.max(a, b))) / 2;
const cx = boxX + (CLOCK_X * W0 - boxX) * BODY;
// Height: the centre that lets the logo be the largest in the circle.
let cy = 0;
let r = Infinity;
for (let y = 500; y < 1100; y += 4) {
  const d = reach(cx, y);
  if (d < r) [cy, r] = [y, d];
}
const k = ((SIZE / 2) * FILL) / r;
console.log({ boxX, cx, cy, r, scale: k });

const NAMES: Record<Look, string> = { white: 'msp-avatar-santa', prism: 'msp-avatar-santa-gloss', glass: 'msp-avatar-santa-glass' };
// How it looks in the app: round, at profile, Story bar and comment size, light and dark.
const parts = [];
for (const [row, l] of (['white', 'prism', 'glass'] as Look[]).entries()) {
  const png = await draw(W0 * k, SIZE / 2 - cx * k, SIZE / 2 - cy * k, l);
  await sharp(png).png().toFile(`${OUT}/${NAMES[l]}.png`);
  await sharp(png).jpeg({ quality: 97, chromaSubsampling: '4:4:4' }).toFile(`${OUT}/${NAMES[l]}.jpg`);
  const round = async (d: number) =>
    sharp(await sharp(png).resize(d, d).toBuffer())
      .composite([{ input: Buffer.from(`<svg width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}"/></svg>`), blend: 'dest-in' }])
      .png()
      .toBuffer();
  for (const left of [0, 900]) {
    parts.push({ input: await round(560), left: left + 40, top: row * 620 + 30 });
    parts.push({ input: await round(180), left: left + 660, top: row * 620 + 80 });
    parts.push({ input: await round(80), left: left + 710, top: row * 620 + 330 });
  }
}
await sharp({ create: { width: 1800, height: 1860, channels: 3, background: '#ffffff' } })
  .composite([{ input: { create: { width: 900, height: 1860, channels: 3, background: '#000' } }, left: 900, top: 0 }, ...parts])
  .png()
  .toFile(`${OUT}/preview.png`);
