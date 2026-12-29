// The DK1 spec (dark mode Reel): plates and screens from content/labs/DK1 (gitignored), the numbers and lists from its
// facts.json (written by lab/darkmode/facts.ts from the app's public repo and one production query).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DarkModeReelSpec } from '../../src/motion/reel-darkmode.ts';
import { ROOT } from '../../src/render/server.ts';

export const LAB = 'DK1';
export const DIR = join(ROOT, 'content/labs', LAB);
const pick = (dir: string, name: string) => ['.png', '.jpg', '.svg'].map(e => `/content/labs/${LAB}/${dir}/${name}${e}`).find(p => existsSync(join(ROOT, p))) ?? `/content/labs/${LAB}/assets/blank.svg`;
const look = (n: string) => ({ light: pick('shots', `${n}-light`), dark: pick('shots', `${n}-dark`) });

export function darkModeSpec(): DarkModeReelSpec {
  const f = JSON.parse(readFileSync(join(DIR, 'facts.json'), 'utf8'));
  const plates = existsSync(join(DIR, 'plates.json')) ? JSON.parse(readFileSync(join(DIR, 'plates.json'), 'utf8')) : { bulb: { x: 540, y: 215, r: 95 } };
  return {
    wall: { on: pick('plates', 'wall-on'), off: pick('plates', 'wall-off') }, bulb: plates.bulb,
    screens: { puzzle: look('puzzle'), me: look('me'), list: look('list'), appearance: look('appearance') },
    requests: f.requests.rows, icons: f.icons.drawings, reds: f.reds.shades, xmas: { count: f.xmas.count, titles: f.xmas.titles },
  };
}
