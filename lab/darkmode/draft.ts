// Promotes the DK1 Reel into a draft for the review app: video with sound, fresh facts, caption, alt text, tags.
//   node lab/darkmode/draft.ts --video content/labs/DK1/video/<file>-sound.mp4 --music "<bed>"
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { DRAFTS, loadDraft, saveDraft, type Draft } from '../../src/drafts/model.ts';
import { DIR } from './spec.ts';

const { values: o } = parseArgs({ options: { video: { type: 'string' }, music: { type: 'string' }, id: { type: 'string' } } });
if (!o.video || !existsSync(o.video)) { console.error('usage: node lab/darkmode/draft.ts --video <mp4> --music "<bed>"'); process.exit(2); }
const id = o.id ?? '2026-12-29-reel-darkmode', dir = join(DRAFTS, id), old = existsSync(join(dir, 'draft.yaml')) ? loadDraft(id) : undefined;
if (old && ['scheduled', 'published'].includes(old.status)) throw new Error(`${id} is ${old.status}`);
mkdirSync(join(dir, 'reels'), { recursive: true });
copyFileSync(o.video, join(dir, 'reels', 'reel-darkmode.mp4'));
copyFileSync(join(DIR, 'video', 'reel-darkmode.jpg'), join(dir, 'reels', 'reel-darkmode.jpg'));
const facts = JSON.parse(readFileSync(join(DIR, 'facts.json'), 'utf8'));
writeFileSync(join(dir, 'facts.json'), JSON.stringify(facts, null, 1) + '\n');

const alt = `Reel, 44 s, a loop. A paper light bulb hangs over a phone with the MySpeedPuzzling site, and a cord with a blue puzzle piece switches both the room and the screen. Puzzling late? Lights off. In the dark: dark mode is here, a puzzle page and a profile in dark blue. Light: you asked on Monday evening, with two feature requests. Dark: live on Tuesday morning, on iOS and Android too (OK, we had already started). Light: most pages have a new look. Dark: the old design had ${facts.reds.documented} different reds, shown as a jigsaw with one piece in each red, still tidying up. Light: ${Math.floor(facts.icons.drawn / 100) * 100}+ icons, all our own. Dark: ${facts.xmas.count} changes on Christmas Day, sorry, family. Light: dark mode follows your phone. A tap on Dark switches the room off: or you choose in Appearance, at the foot of every page.`;
const now = new Date().toISOString();
const draft: Draft = {
  id, status: 'in_review', title: 'Reel: Lights on, lights off (dark mode and the redesign)', pillar: 'feature', format: 'reel',
  tags: {
    series: 'feature-promo', mechanic: 'light switch reveal + small confessions', template: 'reel-darkmode', style: 'H4',
    art: 'paper-cut bulb (lab DK1, Z-Image Turbo), wall relit in code, real MSP pages with invented players',
    music: o.music ?? 'none', cover_ms: 0, reel_mode: 'feed',
  },
  caption: old?.caption_author === 'human' ? old.caption : readFileSync(join(DIR, 'caption.txt'), 'utf8').trim(), caption_author: old?.caption_author ?? 'claude',
  search_phrases: ['jigsaw puzzle'], proper_nouns: ['MySpeedPuzzling', 'Appearance'],
  slides: [{ file: `content/drafts/${id}/reels/reel-darkmode.mp4`, alt }],
  created_at: old?.created_at ?? now, updated_at: now, version: (old?.version ?? 0) + 1,
  publish_policy: {
    catch_up: false, min_gap_hours: 18,
    check_note: 'Dark mode launch Reel (live for everybody since 29 Dec 2026). Feed Reel. Compare with the feed Reel median; read watch time around the first switch (2.4 s) and at the end, the comments on light or dark, and bug reports about dark mode.',
  },
};
saveDraft(draft);
console.log(`draft ${id} v${draft.version}`);
