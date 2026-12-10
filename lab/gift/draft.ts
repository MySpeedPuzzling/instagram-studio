// Promotes the GV1 Reel into a draft for the review app: the finished video (with sound), facts.json (fresh query +
// product facts), the caption and alt text from content/labs/GV1, tags and the publish policy.
//
//   node lab/gift/draft.ts --video content/labs/GV1/video/reel-gift-sound.mp4 [--id 2026-12-10-reel-gift] [--fresh]
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { DRAFTS, saveDraft, type Draft } from '../../src/drafts/model.ts';
import { reelGiftData, GIFT } from '../../src/posts/reel-gift.ts';
import { fmtInt } from '../../src/design/page.ts';
import { ROOT } from '../../src/render/server.ts';

const { values: o } = parseArgs({ options: { video: { type: 'string' }, id: { type: 'string' }, fresh: { type: 'boolean' }, music: { type: 'string' }, cover: { type: 'string' } } });
if (!o.video || !existsSync(o.video)) { console.error('usage: node lab/gift/draft.ts --video <mp4> [--id …] [--fresh] [--music "…"] [--cover ms]'); process.exit(2); }
const LAB = join(ROOT, 'content/labs/GV1');
const id = o.id ?? '2026-12-10-reel-gift';
const dir = join(DRAFTS, id);
mkdirSync(join(dir, 'reels'), { recursive: true });
copyFileSync(o.video, join(dir, 'reels', 'reel-gift.mp4'));
const cover = join(LAB, 'video', 'reel-gift.jpg');
if (existsSync(cover)) copyFileSync(cover, join(dir, 'reels', 'reel-gift.jpg'));

const { data, facts } = reelGiftData({ fresh: !!o.fresh });
writeFileSync(join(dir, 'facts.json'), JSON.stringify({ queried_at: data.queriedAt, ...facts }, null, 1) + '\n');
const caption = readFileSync(join(LAB, 'caption.txt'), 'utf8').trim();
if (!caption.includes(fmtInt(data.solved100))) console.warn(`caption number differs from the fresh data (${fmtInt(data.solved100)}): update caption.txt and re-render`);

const alt = `Reel, 39 s, a loop in paper-cut Christmas scenes. You can't surprise a puzzler: we shake every present. A coral present rattles: 1000 pieces. A blue polka-dot one: 500 pieces, probably a cat. A white one: already solved it, since ${fmtInt(data.solved100)} of our puzzlers have solved 100+ different puzzles (data ${data.queriedAt.slice(0, 10)}). Then a white envelope is shaken and makes no sound. It doesn't rattle. Finally, a surprise. Four MySpeedPuzzling gift vouchers fly out of it in pink, purple, navy and teal: 3, 6, 9 or 12 months of membership. Pick their colour: for the colour sorter, the night owl, the speed demon, the box collector. By e-mail in seconds, even on the 24th, from €${GIFT.eur[3]} at myspeedpuzzling.com. Back under the tree, a pink voucher now lies among the presents: send this to whoever buys your presents.`;
const now = new Date().toISOString();
const draft: Draft = {
  id, status: 'draft', title: "Reel: You can't surprise a puzzler (gift vouchers, the shake test)", pillar: 'feature', format: 'reel',
  tags: {
    series: 'feature-promo', mechanic: 'shake-test joke + specific send line (whoever buys your presents)', template: 'reel-gift', style: 'H4',
    art: 'paper-cut stills (lab GV1, Z-Image Turbo) + the real voucher art in code (fake code SHAKE-TEST)',
    music: o.music ?? 'GV1 (pending)', cover_ms: Number(o.cover ?? 50), reel_mode: 'feed',
  },
  caption, caption_author: 'claude', search_phrases: ['gift for puzzlers', 'puzzle gift'], proper_nouns: ['MySpeedPuzzling'],
  slides: [{ file: `content/drafts/${id}/reels/reel-gift.mp4`, alt }],
  created_at: now, updated_at: now, version: 1,
  publish_policy: {
    catch_up: true, min_gap_hours: 18,
    check_note: `Gift voucher launch Reel (vouchers live since 10 Dec 2026: 3/6/9/12 months, from €18, instant e-mail, 4 colours). Regular feed Reel, a humour concept (the shake test) with a send line aimed at whoever buys the puzzler's presents. Compare with the Reel median and the Owls / TV Reels; read sends and shares first (the send line is the test), and the comments for colour picks. The owner posts a Story with a link sticker to ${GIFT.url} the same evening.`,
  },
};
saveDraft(draft);
console.log(`draft ${id}: ${join(dir, 'draft.yaml')}`);
