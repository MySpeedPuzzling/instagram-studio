// GV1 lab: Reel "You can't surprise a puzzler" (gift vouchers, owner 2026-12-10). Renders QA frames and (with --video)
// the Reel from the chosen paper-cut stills (content/labs/GV1/plates.json: { tree, coral, sky, white, envelope } →
// { src, pos? }; any missing plate falls back to the first still of that shot, then to a flat placeholder).
//
//   node lab/gift/run.ts [--fresh] [--video] [--qa-only] [--snap=12.5]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HOUSE, activateVariant } from '../../src/design/house.ts';
import { reelGiftData, type GiftPlate, type ReelGiftSpec } from '../../src/posts/reel-gift.ts';
import { ROOT } from '../../src/render/server.ts';

const LAB = 'GV1';
const DIR = join(ROOT, 'content/labs', LAB);
const rel = (p: string) => '/' + p.slice(ROOT.length + 1);
const chosen: Record<string, GiftPlate> = existsSync(join(DIR, 'plates.json')) ? JSON.parse(readFileSync(join(DIR, 'plates.json'), 'utf8')) : {};
const stills = existsSync(join(DIR, 'stills')) ? readdirSync(join(DIR, 'stills')).filter(f => f.endsWith('.png')).sort() : [];
const SHOT: Record<string, string> = { tree: 'tree', coral: 'gift-coral', sky: 'gift-sky', white: 'gift-white', envelope: 'envelope' };
const plate = (k: string): GiftPlate => chosen[k] ?? (() => {
  const f = stills.find(s => s.startsWith(SHOT[k] + '-'));
  return { src: f ? rel(join(DIR, 'stills', f)) : rel(join(DIR, 'assets', 'placeholder.svg')) };
})();

const { data } = reelGiftData({ fresh: process.argv.includes('--fresh') });
const A = (f: string) => rel(join(DIR, 'assets', f));
const spec: ReelGiftSpec = {
  ...data,
  plates: { tree: plate('tree'), coral: plate('coral'), sky: plate('sky'), white: plate('white'), envelope: plate('envelope') },
  card: { bg: [A('v1.png'), A('v2.png'), A('v3.png'), A('v4.png')], lazyDog: A('lazy_dog.ttf'), courier: A('CourierPrime-Bold.ttf'), qr: A('qr-gift.svg') },
};
console.log('plates:', Object.entries(spec.plates).map(([k, p]) => `${k}=${p.src.split('/').pop()}`).join(' '));

const { reelGiftMotion } = await import('../../src/motion/reel-gift.ts');
const { renderMotion } = await import('../../src/motion/render.ts');
activateVariant(HOUSE);
const motion = reelGiftMotion(HOUSE, spec);
activateVariant(undefined);
const res = await renderMotion(motion, join(DIR, 'video', 'reel-gift'), {
  qaOnly: !process.argv.includes('--video') || process.argv.includes('--qa-only'),
  snap: process.argv.find(a => a.startsWith('--snap='))?.slice(7), label: `${LAB} reel`,
});
for (const w of res.warnings.slice(0, 12)) console.log(`  warn ${w}`);
console.log(res.video ? `video: ${res.video} (${res.renderS?.toFixed(1)} s render, peak ${res.peakGb?.toFixed(2)} GB)` : 'QA ok (no video)');
