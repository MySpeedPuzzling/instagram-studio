// Measures what each icon really covers: renders the SVGs of a folder and saves the convex hull of the visible pixels
// (0..1 of the square box the icon sits in, as <image> centres it) to hulls.json beside them, for src/pieces/fit.ts. Run again when an icon changes:
//   node tools/icon-hulls.ts assets/puzzled-types
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { convexHull } from '../src/pieces/fit.ts';
import type { Point } from '../src/pieces/jigsaw.ts';

const dir = process.argv[2];
if (!dir) throw new Error('usage: node tools/icon-hulls.ts <folder with svg icons>');
const S = 400, out: Record<string, Point[]> = {};
for (const file of readdirSync(dir).filter(f => f.endsWith('.svg')).sort()) {
  const { data, info } = await sharp(join(dir, file), { density: 288 }).ensureAlpha().resize(S, S, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).raw().toBuffer({ resolveWithObject: true });
  const pts: Point[] = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (data[(y * S + x) * info.channels + 3] > 40) pts.push([x + 0.5, y + 0.5]);
  out[file.replace('.svg', '')] = convexHull(pts).map(([x, y]) => [+(x / S).toFixed(4), +(y / S).toFixed(4)]);
}
writeFileSync(join(dir, 'hulls.json'), `{\n${Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
for (const [k, v] of Object.entries(out)) {
  const xs = v.map(p => p[0]), ys = v.map(p => p[1]);
  console.log(k.padEnd(16), `${v.length} points, ${(Math.max(...xs) - Math.min(...xs)).toFixed(2)} × ${(Math.max(...ys) - Math.min(...ys)).toFixed(2)} of the box`);
}
