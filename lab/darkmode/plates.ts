// The Reel's wall in two lights from one AI still (the switched-off paper bulb on a coral wall, lab DK1): the bulb is cut
// out by its difference from the wall and set on a code wall, once lit (coral) and once in the dark (deep navy).
//   node lab/darkmode/plates.ts content/labs/DK1/stills/bulb-paper-302.png
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { DIR } from './spec.ts';

const W = 1080, H = 1920;
// still (896 × 1120): cable from the top, glass centre 450,455, radius 175, lowest edge y 640
const G = { x: 450, y: 455, r: 175, x0: 262, x1: 650, y1: 672 }, S = 0.5, DX = 540 - G.x * S, DY = 12;
const { data: src, info } = await sharp(process.argv[2]).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const px = (x: number, y: number, c: number) => src[(Math.min(info.height - 1, Math.max(0, y)) * info.width + Math.min(info.width - 1, Math.max(0, x))) * 3 + c];
// the still's wall colour behind the bulb, row by row, from clean strips left and right of it
const mean = (x0: number, x1: number, y: number, c: number) => { let s = 0, n = 0; for (let yy = y - 12; yy <= y + 12; yy += 4) for (let x = x0; x < x1; x += 3) { s += px(x, yy, c); n++; } return s / n; };
const rows = Array.from({ length: G.y1 + 1 }, (_, y) => [0, 1, 2].map(c => [mean(140, 230, y, c), mean(690, 780, y, c)]));
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// paper fibre from the empty lower wall, its slow shading taken out, mirrored so no tile edge shows
const GW = 820, GH = 340, fibre = Float32Array.from({ length: GW * GH }, (_, k) => px(38 + (k % GW), 750 + Math.floor(k / GW), 1));
const slow = await sharp(Buffer.from(Uint8ClampedArray.from(fibre)), { raw: { width: GW, height: GH, channels: 1 } }).blur(14).toColourspace('b-w').raw().toBuffer();
const mirror = (v: number, n: number) => { const m = v % (2 * n); return m < n ? m : 2 * n - 1 - m; };
const grain = (x: number, y: number) => { const k = mirror(y, GH) * GW + mirror(x, GW); return (fibre[k] - slow[k]) / 90; };

const lit = Buffer.alloc(W * H * 3), dark = Buffer.alloc(W * H * 3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 3, d = Math.hypot(x - 540, y - (G.y * S + DY)) / 1500, g = 1 + grain(x, y) * 0.5;
  const on = [240, 118, 113].map(v => v * (1.05 - 0.26 * Math.min(1, d)) * g), off = [31, 38, 54].map(v => v * (1.12 - 0.42 * Math.min(1, d)) * (1 + grain(x, y) * 0.8));
  // DY > 0: the first rows repeat the cable
  const sx = (x - DX) / S, sy = Math.max(0, (y - DY) / S);
  if (sx > G.x0 && sx < G.x1 && sy < G.y1) {
    const X = Math.round(sx), Y = Math.round(sy), k = (sx - 185) / (735 - 185);
    const wall = [0, 1, 2].map(c => rows[Y][c][0] * (1 - k) + rows[Y][c][1] * k), p = [0, 1, 2].map(c => px(X, Y, c));
    const edge = smooth(G.x0, G.x0 + 24, sx) * (1 - smooth(G.x1 - 24, G.x1, sx)) * (1 - smooth(G.y1 - 24, G.y1, sy));
    // paper (navy, blue, white) against coral: the blue channel beats the wall's share of it
    const chroma = (p[2] - p[0]) - (wall[2] - wall[0]), a = smooth(45, 85, chroma) * edge;
    const shade = 1 + (Math.min(1.06, (p[0] + p[1] + p[2]) / (wall[0] + wall[1] + wall[2])) - 1) * edge * (1 - a);
    const lum = 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2], tint = [0.36, 0.44, 0.62].map((t, c) => (p[c] * 0.55 + lum * 0.45) * t);
    // lit: the glass (below the socket) becomes warm paper with light in the middle, the filament glows amber
    const glass = smooth(290, 298, sy), wire = 1 - smooth(48, 80, lum), mid = 1 - Math.min(1, Math.hypot(sx - G.x, sy - 462) / 185);
    const glow = [255, 236 + 16 * mid, 186 + 48 * mid].map((v, c) => v * (0.95 + 0.05 * smooth(80, 190, lum)) * (1 - wire) + [246, 178, 92][c] * wire), lamp = p.map((v, c) => v * (1 - glass) + glow[c] * glass);
    for (let c = 0; c < 3; c++) { on[c] = on[c] * shade * (1 - a) + lamp[c] * a; off[c] = off[c] * shade * (1 - a) + (tint[c] + 6) * a; }
  }
  for (let c = 0; c < 3; c++) { lit[i + c] = Math.min(255, Math.max(0, on[c])); dark[i + c] = Math.min(255, Math.max(0, off[c])); }
}
const save = (b: Buffer, f: string) => sharp(b, { raw: { width: W, height: H, channels: 3 } }).png().toFile(join(DIR, 'plates', f));
await Promise.all([save(lit, 'wall-on.png'), save(dark, 'wall-off.png')]);
writeFileSync(join(DIR, 'plates.json'), JSON.stringify({ still: process.argv[2], bulb: { x: 540, y: Math.round(G.y * S + DY), r: Math.round(G.r * S) } }, null, 1));
