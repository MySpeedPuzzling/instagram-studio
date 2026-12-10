// XM1 lab: animated Christmas greeting Story "the developer's Advent calendar" (owner 2026-12-10). The copy, names
// included, lives in content/labs/XM1/copy.json (gitignored: this repo is public). Renders QA frames (--snap=dir) or
// (with --video) the video to content/labs/XM1/video/story-advent.mp4.
//
//   node lab/xmas/story.ts [--video] [--snap=dir]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HOUSE, activateVariant } from '../../src/design/house.ts';
import { ROOT } from '../../src/render/server.ts';
import type { AdventStoryCopy } from '../../src/motion/story-advent.ts';

const DIR = join(ROOT, 'content/labs/XM1');
const copy: AdventStoryCopy = JSON.parse(readFileSync(join(DIR, 'copy.json'), 'utf8'));
const { adventStoryMotion } = await import('../../src/motion/story-advent.ts');
const { renderMotion } = await import('../../src/motion/render.ts');
activateVariant(HOUSE);
const motion = adventStoryMotion(HOUSE, copy);
activateVariant(undefined);
const res = await renderMotion(motion, join(DIR, 'video', 'story-advent'), {
  qaOnly: !process.argv.includes('--video'),
  snap: process.argv.find(a => a.startsWith('--snap='))?.slice(7), label: 'XM1 story',
});
for (const w of res.warnings.slice(0, 12)) console.log(`  warn ${w}`);
console.log(res.video ? `video: ${res.video} (${res.renderS?.toFixed(1)} s render, peak ${res.peakGb?.toFixed(2)} GB)` : 'QA ok (no video)');
