// DK1 lab: QA frames (and with --video the MP4) of the dark mode Reel.   node lab/darkmode/run.ts [--video]
import { join } from 'node:path';
import { HOUSE, activateVariant } from '../../src/design/house.ts';
import { reelDarkModeMotion } from '../../src/motion/reel-darkmode.ts';
import { renderMotion } from '../../src/motion/render.ts';
import { DIR, LAB, darkModeSpec } from './spec.ts';

activateVariant(HOUSE);
const motion = reelDarkModeMotion(HOUSE, darkModeSpec());
activateVariant(undefined);
const res = await renderMotion(motion, join(DIR, 'video', 'reel-darkmode'), { qaOnly: !process.argv.includes('--video'), snap: join(DIR, 'snap'), label: `${LAB} reel` });
for (const w of res.warnings.slice(0, 12)) console.log(`  warn ${w}`);
console.log(res.video ? `video: ${res.video}` : 'QA ok (no video)');
process.exit(0);
