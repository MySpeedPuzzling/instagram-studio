// Promotes the XM1 Reel "Knock knock" into a draft for the review app: the finished video (with sound), facts.json
// (the features behind doors 1–10, released 1–10 Dec, from the app's main commits), the caption from
// content/labs/XM1/caption.txt, alt text from the copy, tags and the publish policy.
//
//   node lab/xmas/draft.ts --video content/labs/XM1/video/ra-<bed>-sound.mp4 --music "<bed>" [--id 2026-12-11-reel-advent]
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { DRAFTS, loadDraft, saveDraft, type Draft } from '../../src/drafts/model.ts';
import { ROOT } from '../../src/render/server.ts';
import type { AdventReelCopy } from '../../src/motion/reel-advent.ts';

const { values: o } = parseArgs({ options: { video: { type: 'string' }, id: { type: 'string' }, music: { type: 'string' } } });
if (!o.video || !existsSync(o.video)) { console.error('usage: node lab/xmas/draft.ts --video <mp4> --music "<bed>" [--id …]'); process.exit(2); }
const LAB = join(ROOT, 'content/labs/XM1');
const id = o.id ?? '2026-12-11-reel-advent';
const dir = join(DRAFTS, id);
mkdirSync(join(dir, 'reels'), { recursive: true });
copyFileSync(o.video, join(dir, 'reels', 'reel-advent.mp4'));
const cover = join(LAB, 'video', 'reel-advent.jpg');
if (existsSync(cover)) copyFileSync(cover, join(dir, 'reels', 'reel-advent.jpg'));

const copy: AdventReelCopy = JSON.parse(readFileSync(join(LAB, 'copy-reel.json'), 'utf8'));
// facts: no database numbers; the claim "10 days, 10 new features" rests on the merge dates in the public repo
const facts = JSON.parse(readFileSync(join(LAB, 'facts.json'), 'utf8'));
writeFileSync(join(dir, 'facts.json'), JSON.stringify(facts, null, 1) + '\n');
const caption = readFileSync(join(LAB, 'caption.txt'), 'utf8').trim();
const doors = copy.features.map((f, i) => `${i + 1} ${f}`).join(', ');
const [a1, a2, a3] = copy.answers;
const alt = `Reel, a knock-knock joke on a jigsaw Advent calendar with 24 doors. ${copy.knock} ${copy.who} ${a1} Each door opens to a feature that went live on MySpeedPuzzling in the first 10 days of December: ${doors}. ${a2} ${a3} ${copy.total.join(' ')} Doors 11 to 24 all knock at once: ${copy.next.join(' ')} A paper-cut Christmas tree rises: ${copy.greet.join(' ')} ${copy.ps.join(' ')}`;
const now = new Date().toISOString();
const prev = existsSync(join(dir, 'draft.yaml')) ? loadDraft(id) : undefined;
const draft: Draft = {
  id, status: 'in_review', title: 'Reel: Knock knock (Advent greeting, a new feature behind every door)', pillar: 'community', format: 'reel',
  tags: {
    series: 'seasonal', season: 'advent-2026', mechanic: 'knock-knock joke, rule of three then speed-up, P.S. callback', template: 'reel-advent', style: 'H4',
    art: 'generator jigsaw Advent calendar + paper-cut tree still from lab GV1', music: o.music ?? 'pending', cover_ms: 50, reel_mode: 'feed',
  },
  caption: prev?.caption_author === 'human' ? prev.caption : caption, caption_author: prev?.caption_author === 'human' ? 'human' : 'claude',
  search_phrases: ['puzzle app'], proper_nouns: ['MySpeedPuzzling', ...copy.greet[0].split(' & ')],
  slides: [{ file: `content/drafts/${id}/reels/reel-advent.mp4`, alt }],
  created_at: prev?.created_at ?? now, updated_at: now, version: (prev?.version ?? 0) + 1,
  publish_policy: {
    catch_up: true, min_gap_hours: 18,
    check_note: 'Seasonal greeting Reel from the two people behind MySpeedPuzzling: a knock-knock joke over an Advent calendar where doors 1-10 are 10 features shipped 1-10 Dec 2026, then a plot twist (the biggest ones are still coming). Regular feed Reel, humour, no data hook. Compare with the Reel median and the gift / TV Reels; read comments (the question asks for a favourite door) and shares. The owner shares it to the Story.',
  },
};
saveDraft(draft);
console.log(`draft ${id} v${draft.version}: ${join(dir, 'draft.yaml')}`);
