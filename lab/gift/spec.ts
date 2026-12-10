// The GV1 spec shared by the Reel (lab/gift/run.ts) and the animated Story (lab/gift/story-video.ts): the chosen
// paper-cut stills (content/labs/GV1/plates.json: { tree, coral, sky, white, envelope } → { src, pos? }; a missing plate
// falls back to the first still of that shot, then to a flat placeholder) and the real voucher art.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { reelGiftData, type GiftPlate, type ReelGiftSpec } from '../../src/posts/reel-gift.ts';
import { ROOT } from '../../src/render/server.ts';

export const LAB = 'GV1';
export const DIR = join(ROOT, 'content/labs', LAB);
const rel = (p: string) => '/' + p.slice(ROOT.length + 1);
const SHOT: Record<string, string> = { tree: 'tree', coral: 'gift-coral', sky: 'gift-sky', white: 'gift-white', envelope: 'envelope' };

export function giftSpec(o: { fresh: boolean }): ReelGiftSpec {
  const chosen: Record<string, GiftPlate> = existsSync(join(DIR, 'plates.json')) ? JSON.parse(readFileSync(join(DIR, 'plates.json'), 'utf8')) : {};
  const stills = existsSync(join(DIR, 'stills')) ? readdirSync(join(DIR, 'stills')).filter(f => f.endsWith('.png')).sort() : [];
  const plate = (k: string): GiftPlate => chosen[k] ?? (() => {
    const f = stills.find(s => s.startsWith(SHOT[k] + '-'));
    return { src: f ? rel(join(DIR, 'stills', f)) : rel(join(DIR, 'assets', 'placeholder.svg')) };
  })();
  const { data } = reelGiftData(o);
  const A = (f: string) => rel(join(DIR, 'assets', f));
  return {
    ...data,
    plates: { tree: plate('tree'), coral: plate('coral'), sky: plate('sky'), white: plate('white'), envelope: plate('envelope') },
    card: { bg: [A('v1.png'), A('v2.png'), A('v3.png'), A('v4.png')], lazyDog: A('lazy_dog.ttf'), courier: A('CourierPrime-Bold.ttf'), qr: A('qr-gift.svg') },
  };
}
