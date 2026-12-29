// Facts of the dark mode Reel, counted fresh: the app's public repo (a local clone) and one read-only production query.
//   node lab/darkmode/facts.ts [--app ~/www/speedpuzzling.cz]
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { query } from '../../src/data/db.ts';
import { DIR } from './spec.ts';

const APP = process.argv.includes('--app') ? process.argv[process.argv.indexOf('--app') + 1] : join(homedir(), 'www/speedpuzzling.cz');
const git = (...a: string[]) => execFileSync('git', ['-C', APP, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const now = new Date().toISOString();

// Christmas Day: pull requests merged to main on 25 December, Prague time
const subjects = git('log', 'origin/main', '--since=2026-12-25 00:00 +0100', '--until=2026-12-25 23:59:59 +0100', '--format=%s').trim().split('\n').filter(s => /\(#\d+\)$/.test(s));
// titles any puzzler understands, word for word as merged
const SHOWN = ['One puzzle is "1 puzzle", not "1 puzzles"', 'Small grey words are the darker grey, easier to read', '"See all" and "View all" are "Show all" everywhere', 'Country names in the page\'s language everywhere', 'Back from another site keeps what was typed', 'A tapped link\'s page starts at its top at once', 'A player without a photo is the whole flag everywhere', 'Small repairs of filters and windows', 'Small repairs a player meets'];
const all = new Set(subjects.map(s => s.replace(/( \(#\d+\))+$/, ''))), titles = SHOWN.filter(t => all.has(t));
if (titles.length !== SHOWN.length) throw new Error(`not merged that day: ${SHOWN.filter(t => !all.has(t))}`);

// Reds typed by hand in styles and templates on 22 Dec. The documented count is 78 (docs/design-system/colour-unification.md);
// this rule finds 79 in the same commit range, so the picture shows the 78 most used ones.
const rev = git('rev-list', '-1', '--before=2026-12-22 06:00', 'origin/main').trim();
const seen = new Map<string, number>();
for (const l of git('grep', '-h', '-I', '#', rev, '--', 'assets', 'templates').split('\n')) {
  if (l.length > 3000) continue;
  for (const m of l.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g)) { let c = m[1].toLowerCase(); if (c.length === 3) c = [...c].map(x => x + x).join(''); seen.set(c, (seen.get(c) ?? 0) + 1); }
}
const hsl = (c: string) => { const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255), x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, l = (x + n) / 2; const H = d ? (x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0; return { H, l, s: d ? d / (1 - Math.abs(2 * l - 1)) : 0 }; };
const found = [...seen].filter(([c]) => { const { H, s, l } = hsl(c); return (H >= 345 || H <= 12) && s >= 0.35 && l >= 0.3 && l <= 0.8; }).sort((a, b) => b[1] - a[1]);
const documented = Number(git('show', 'origin/main:docs/design-system/colour-unification.md').match(/(\d+) different reds/)![1]);
const shades = found.slice(0, documented).map(([c]) => c).sort((a, b) => hsl(b).l - hsl(a).l);
if (shades.length !== documented) throw new Error(`only ${shades.length} reds found for ${documented}`);

const php = git('show', 'origin/main:src/Value/OwnIcons.php');
const own = new Map([...php.slice(php.indexOf('DRAWINGS')).matchAll(/^\s+'([\w-]+)' => '(<.*>)',$/gm)].map(m => [m[1], m[2]] as const));
// the wall of icons: the puzzling ones first, then the rest without small twins, 9 × 12
const first = ['puzzle', 'time', 'medal', 'streak', 'difficulty', 'box', 'gem', 'event', 'pair', 'crown', 'swap', 'wish', 'stats', 'gift', 'tip', 'photo', 'referee', 'ship', 'bell', 'voucher'].filter(n => own.has(n));
const drawings = [...new Set([...first, ...own.keys()])].filter(n => !['firstsmall', 'privatesmall', 'lines'].includes(n)).slice(0, 108).map(n => own.get(n)!);
if (drawings.length !== 108) throw new Error(`${drawings.length} icons for a wall of 108`);
const count = Number(git('show', 'origin/main:docs/design-system/icons.md').match(/(\d+) icons drawn/)![1]);

const q = query('feature-requests-dark-mode', { fresh: true });
const requests = q.rows.map((r: Record<string, unknown>) => ({ title: String(r.title), when: String(r.asked) }));
writeFileSync(join(DIR, 'facts.json'), JSON.stringify({
  queried_at: now, 'feature-requests-dark-mode': q, requests: { rows: requests },
  xmas: { source: 'pull requests merged to main on 2026-12-25 (Prague)', count: subjects.length, titles },
  reds: { source: 'docs/design-system/colour-unification.md, counted 2026-12-22', documented, found: found.length, shades },
  icons: { source: 'docs/design-system/icons.md + src/Value/OwnIcons.php', count, drawn: own.size, drawings },
}, null, 1) + '\n');
console.log({ xmas: subjects.length, titles: titles.length, reds: documented, found: found.length, icons: count, drawings: drawings.length, requests });
