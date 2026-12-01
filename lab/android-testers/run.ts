// AT1 lab: Story "Android puzzlers, test our app" (owner 2026-12-02: call for Android testers of the MSP app, with
// music, published by the API). Renders the still and (with --video) the animated Story.
//
//   node lab/android-testers/run.ts [--video] [--qa-only]
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { HOUSE, HOUSE_CSS, STICKER_STORY_SAFE, activateVariant } from '../../src/design/house.ts';
import { page } from '../../src/design/page.ts';
import { androidTestersStory } from '../../src/posts/story-android-testers.ts';
import { metered } from '../../src/render/meter.ts';
import { createRenderer } from '../../src/render/render.ts';
import { ROOT } from '../../src/render/server.ts';

const LAB = 'AT1';
const DIR = join(ROOT, 'content/labs', LAB);
mkdirSync(DIR, { recursive: true });
activateVariant(HOUSE);
const html = androidTestersStory(HOUSE);
activateVariant(undefined);

const renderer = await createRenderer(DIR);
try {
  await metered(join(DIR, 'runs.jsonl'), { lab: LAB, run_id: `${LAB}-${Date.now()}`, posts: 1, slides: 1, engine: 'playwright/chromium' }, async () => {
    const r = await renderer.render({ id: `${LAB}-still`, html: page(html, { frame: 'story', css: HOUSE_CSS, title: `${LAB} still` }), frame: 'story', safe: STICKER_STORY_SAFE });
    for (const e of r.qa.errors) console.log(`  ERROR: ${e}`);
    for (const w of r.qa.warnings ?? []) console.log(`  warn: ${w}`);
    console.log(`still: ${r.jpg}`);
  });
} finally { await renderer.close(); }

if (process.argv.includes('--video')) {
  const { androidTestersStoryMotion } = await import('../../src/motion/story-android-testers.ts');
  const { renderMotion } = await import('../../src/motion/render.ts');
  activateVariant(HOUSE);
  const motion = androidTestersStoryMotion(HOUSE);
  activateVariant(undefined);
  const res = await renderMotion(motion, join(DIR, 'video', 'story-android-testers'), { qaOnly: process.argv.includes('--qa-only'), snap: process.argv.find(a => a.startsWith('--snap='))?.slice(7), label: `${LAB} story video` });
  for (const w of res.warnings.slice(0, 8)) console.log(`  warn ${w}`);
  console.log(res.video ? `video: ${res.video} (${res.renderS?.toFixed(1)} s render, peak ${res.peakGb?.toFixed(2)} GB, ${((res.bytes ?? 0) / 1e6).toFixed(1)} MB)` : 'QA ok (no video)');
}
