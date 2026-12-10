// XM1 lab: Reel "Knock knock" (owner 2026-12-10: Christmas greeting, a feature behind every Advent door). The copy,
// names included, lives in content/labs/XM1/copy-reel.json (gitignored: this repo is public). Renders QA frames
// (--snap=dir) or (with --video) the video to content/labs/XM1/video/reel-advent.mp4.
//
//   node lab/xmas/reel.ts [--video] [--snap=dir]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HOUSE, activateVariant } from '../../src/design/house.ts';
import { ROOT } from '../../src/render/server.ts';
import type { AdventReelCopy } from '../../src/motion/reel-advent.ts';

const DIR = join(ROOT, 'content/labs/XM1');
const copy: AdventReelCopy = JSON.parse(readFileSync(join(DIR, 'copy-reel.json'), 'utf8'));
const { reelAdventMotion } = await import('../../src/motion/reel-advent.ts');
const { renderMotion } = await import('../../src/motion/render.ts');
activateVariant(HOUSE);
const motion = reelAdventMotion(HOUSE, copy);
activateVariant(undefined);
console.log(`duration ${motion.duration.toFixed(1)} s`);
const res = await renderMotion(motion, join(DIR, 'video', 'reel-advent'), {
  qaOnly: !process.argv.includes('--video'),
  snap: process.argv.find(a => a.startsWith('--snap='))?.slice(7), label: 'XM1 reel',
});
for (const w of res.warnings.slice(0, 12)) console.log(`  warn ${w}`);
console.log(res.video ? `video: ${res.video} (${res.renderS?.toFixed(1)} s render, peak ${res.peakGb?.toFixed(2)} GB)` : 'QA ok (no video)');
