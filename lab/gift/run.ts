// GV1 lab: Reel "You can't surprise a puzzler" (gift vouchers, owner 2026-12-10). Renders QA frames and (with --video)
// the Reel from the chosen paper-cut stills (lab/gift/spec.ts).
//
//   node lab/gift/run.ts [--fresh] [--video] [--qa-only] [--snap=12.5]
import { join } from 'node:path';
import { HOUSE, activateVariant } from '../../src/design/house.ts';
import { DIR, LAB, giftSpec } from './spec.ts';

const spec = giftSpec({ fresh: process.argv.includes('--fresh') });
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
