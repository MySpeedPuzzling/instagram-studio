// Instagram profile picture with the Santa hat logo, centred for the round crop.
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
/** The logo `w` px wide with its corner at x, y on a white SIZE square, drawn at twice the size and scaled down. */
const draw = async (w: number, x: number, y: number) => {
  const page = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${SIZE * 2}" height="${SIZE * 2}" viewBox="0 0 ${SIZE} ${SIZE}">
    <rect width="${SIZE}" height="${SIZE}" fill="#fff"/>
    ${svg.replace(/<svg([^>]*?)\swidth="[^"]+"\sheight="[^"]+"/, `<svg$1 x="${x}" y="${y}" width="${w}" height="${(w * vh) / vw}"`)}</svg>`;
  const big = await sharp(Buffer.from(page), { limitInputPixels: false }).png().toBuffer();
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

const png = await draw(W0 * k, SIZE / 2 - cx * k, SIZE / 2 - cy * k);
await sharp(png).removeAlpha().png().toFile(`${OUT}/msp-avatar-santa.png`);
await sharp(png).removeAlpha().jpeg({ quality: 97, chromaSubsampling: '4:4:4' }).toFile(`${OUT}/msp-avatar-santa.jpg`);

// How it looks in the app: round, at profile, Story bar and comment size, light and dark.
const round = async (d: number) =>
  sharp(await sharp(png).resize(d, d).toBuffer())
    .composite([{ input: Buffer.from(`<svg width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}"/></svg>`), blend: 'dest-in' }])
    .png()
    .toBuffer();
const parts = [];
for (const [i] of ['light', 'dark'].entries()) {
  const left = i * 900;
  parts.push({ input: await round(560), left: left + 40, top: 40 });
  parts.push({ input: await round(180), left: left + 660, top: 80 });
  parts.push({ input: await round(80), left: left + 710, top: 330 });
}
await sharp({ create: { width: 1800, height: 640, channels: 3, background: '#e9ebef' } })
  .composite([{ input: { create: { width: 900, height: 640, channels: 3, background: '#000' } }, left: 900, top: 0 }, ...parts])
  .png()
  .toFile(`${OUT}/preview.png`);
