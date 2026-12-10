// GV1 lab: animated Story "The perfect gift for a puzzler doesn't exist… Wait, what?" (owner 2026-12-10), posted by
// the owner with a link sticker to the gift page. Renders QA frames (--snap=dir) or (with --video) the video to
// content/labs/GV1/video/story-gift.mp4 plus a sticker guide (the last frame with the sticker box drawn in).
//
//   node lab/gift/story-video.ts [--video] [--snap=dir]
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { HOUSE, activateVariant } from '../../src/design/house.ts';
import { DIR, LAB, giftSpec } from './spec.ts';

const spec = giftSpec({ fresh: false });
const { giftStoryMotion, STICKER_BOX, DURATION } = await import('../../src/motion/story-gift.ts');
const { renderMotion } = await import('../../src/motion/render.ts');
activateVariant(HOUSE);
const motion = giftStoryMotion(HOUSE, spec);
activateVariant(undefined);
const out = join(DIR, 'video', 'story-gift');
const res = await renderMotion(motion, out, {
  qaOnly: !process.argv.includes('--video'),
  snap: process.argv.find(a => a.startsWith('--snap='))?.slice(7), label: `${LAB} story`,
});
for (const w of res.warnings.slice(0, 12)) console.log(`  warn ${w}`);
if (res.video) {
  console.log(`video: ${res.video} (${res.renderS?.toFixed(1)} s render, peak ${res.peakGb?.toFixed(2)} GB)`);
  const guide = `${out}-sticker-guide.jpg`, b = STICKER_BOX;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(DURATION - 0.2), '-i', res.video, '-frames:v', '1', '-q:v', '3', `${out}-last.jpg`]);
  execFileSync('magick', [`${out}-last.jpg`, '-fill', 'none', '-stroke', '#ffb0ab', '-strokewidth', '6', '-draw', `roundrectangle ${b.x0},${b.y0} ${b.x1},${b.y1} 40,40`,
    '-fill', '#ffb0ab', '-stroke', 'none', '-pointsize', '38', '-gravity', 'NorthWest', '-annotate', `+${b.x0 + 110}+${b.y1 + 12}`, 'link sticker here', guide]);
  console.log(`guide: ${guide}`);
} else console.log('QA ok (no video)');
