// Facts for the Weekly Numbers (src/posts/weekly.ts): the queries, the box images and the spec the slides render from.
// Every query counts solves *finished* in the last full ISO week (Mon–Sun): about 1 in 6 results logged in a week are
// older solves typed in later, and they'd otherwise top "most solves" and could pass for the week's fastest.
// The draft tool runs it fresh on Monday (owner rule: fresh data on the day); labs reuse the cache (fresh: false).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fetchBoxes } from '../data/boxes.ts';
import { query, type QueryResult } from '../data/db.ts';
import { doNotFeature, invalidHandles } from '../data/featuring.ts';
import { ROOT } from '../render/server.ts';
import type { ActiveRow, AppNews, EventRow, FastRow, Kind, Person, RecordRow, Segment, WeeklySpec } from './weekly.ts';

const num = Number;

/** Deterministic 32-bit generator (mulberry32), so the shoutout draw is the same every time it's re-run. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Display names without emoji (slides use the house font only; the QA rejects emoji in graphics). */
const plainName = (n: string) => n.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, '')
  // no handles on slides (standing rule): "Feifei (@feifeipuzzle)" → "Feifei"
  .replace(/\(?\s*@[A-Za-z0-9._]+\s*\)?/g, ' ').replace(/\(\s*\)/g, ' ').replace(/\s+/g, ' ').trim();
/** A handle we can photo-tag: lowercase (Instagram ignores case), never one Instagram rejected before. */
const badHandles = invalidHandles();
const tagHandle = (raw: string | null | undefined) => { const v = raw?.toLowerCase(); return v && !badHandles.has(v) ? v : undefined; };
const flagOk = (cc: string | undefined) => !!cc && /^[A-Z]{2}$/.test(cc) && existsSync(join(ROOT, 'node_modules/circle-flags/flags', `${cc.toLowerCase()}.svg`));
const person = (r: { [k: string]: string | null | undefined }): Person => ({
  id: r.player_id!, name: plainName(r.player ?? r.name ?? ''), country: flagOk(r.country ?? undefined) ? r.country! : undefined, handle: tagHandle(r.ig_handle),
});

/** Why a puzzler's count is so high, when one thing explains it (standing rule: a surprising number is explained where it stands). */
const whyMany = (r: Record<string, string>) => num(r.top_times) >= 10 ? `${r.top_times}× the same ${r.top_pieces}-piece puzzle`
  : num(r.advent) >= 10 ? `${r.advent} advent calendar puzzles` : undefined;

/** The city of a venue address: the last part, or the one before a US/CA state code ("A Bar…, Minneapolis, MN"), without its postcode. */
const cityOf = (loc: string) => {
  const xs = loc.split(',').map(x => x.trim()).filter(Boolean);
  return ((/^[A-Z]{2}$/.test(xs.at(-1) ?? '') && xs.length > 1 ? xs.at(-2) : xs.at(-1)) ?? '').replace(/^\d{4,5}\s+/, '');
};

export interface WeeklyOptions { fresh: boolean; season: number; episode: number; segments: Segment[]; question: string; shoutouts?: number }

export async function buildWeeklySpec(o: WeeklyOptions): Promise<{ spec: WeeklySpec; facts: Record<string, QueryResult> }> {
  const names = ['weekly-totals', 'weekly-days', 'weekly-fastest', 'weekly-groups', 'weekly-active', 'weekly-active-groups', 'weekly-pool', 'weekly-facts', 'weekly-biggest', 'boxes-week-top', 'weekly-events', 'weekly-records'] as const;
  const q = Object.fromEntries(names.map(n => [n, query(n, { fresh: o.fresh })])) as Record<typeof names[number], QueryResult>;
  const t = q['weekly-totals'].rows[0], f = q['weekly-facts'].rows[0], days = q['weekly-days'].rows;
  if (!t || !f || days.length !== 7 || q['boxes-week-top'].rows.length < 5) throw new Error('weekly: a query came back incomplete');
  const blocked = doNotFeature();

  const start = new Date(t.week_start + 'T00:00:00Z'), end = new Date(start.getTime() + 6 * 86_400_000);
  const md = (d: Date) => `${d.getUTCDate()} ${d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}`; // en-GB gives "Sept"
  const range = start.getUTCMonth() === end.getUTCMonth() ? `${start.getUTCDate()}–${md(end)} ${end.getUTCFullYear()}` : `${md(start)} – ${md(end)} ${end.getUTCFullYear()}`;

  // Fastest: solo from weekly-fastest (one row per puzzler), pairs and teams from weekly-groups (every member featurable).
  const fast: FastRow[] = [
    ...q['weekly-fastest'].rows.filter(r => !blocked.has(r.player_id)).map(r => ({
      kind: 'solo' as Kind, pieces: num(r.pieces), seconds: num(r.seconds), firstAttempt: r.first_attempt === 't', puzzle: r.puzzle, brand: r.brand, people: [person(r)], image: r.image || undefined,
    })),
    ...q['weekly-groups'].rows.map(r => ({ r, people: (JSON.parse(r.members) as Array<{ player_id: string; name: string; country: string | null; ig_handle: string | null }>).map(person) }))
      .filter(({ people }) => people.every(p => !blocked.has(p.id)))
      .map(({ r, people }) => ({
        kind: r.type as Kind, pieces: num(r.pieces), seconds: num(r.seconds), firstAttempt: r.first_attempt === 't', puzzle: r.puzzle, brand: r.brand, people, teamName: r.team_name || undefined, image: r.image || undefined,
      })),
  ];

  // Most solves: solo per puzzler; pairs and teams per line-up (the same members together), never members merged by
  // equal counts (owner 2026-10-26: two puzzlers rotating through teams read as one team).
  const active: ActiveRow[] = [
    ...q['weekly-active'].rows.filter(r => r.type === 'solo' && !blocked.has(r.player_id) && plainName(r.player ?? ''))
      .map(r => ({ kind: 'solo' as Kind, people: [person(r)], results: num(r.results), pieces: num(r.pieces), why: whyMany(r), image: r.last_image || undefined })),
    ...q['weekly-active-groups'].rows.map(r => ({ r, people: (JSON.parse(r.members ?? '[]') as Array<{ [k: string]: string | null }>).map(person) }))
      .filter(({ people }) => people.length >= 2 && people.every(p => p.name && !blocked.has(p.id)))
      .map(({ r, people }) => ({ kind: r.type as Kind, people, results: num(r.results), pieces: num(r.pieces), teamName: r.team_name || undefined, image: r.last_image || undefined })),
  ];

  // Every row on the board shows a different box: a puzzler's next-latest one when a row above already has it (ep. 10).
  const usedBoxes = new Set<string>(), soloImages = new Map(q['weekly-active'].rows.filter(r => r.type === 'solo').map(r => [r.player_id, JSON.parse(r.last_images || '[]') as string[]]));
  for (const a of active) {
    if (a.kind === 'solo') a.image = (soloImages.get(a.people[0].id) ?? []).find(i => !usedBoxes.has(i)) ?? a.image;
    if (a.image) usedBoxes.add(a.image);
  }

  const top = q['boxes-week-top'].rows.slice(0, 5);

  // Shoutout draw: everyone who solved something, minus anyone already named on another slide, drawn with a seed made
  // from the week (same week → same three, however often the draft is re-rendered).
  const shown = new Set([...fast.flatMap(r => r.people.map(p => p.id)), ...active.flatMap(a => a.people.map(p => p.id))]);
  const pool = q['weekly-pool'].rows.filter(r => !blocked.has(r.player_id) && r.player.trim());
  const seed = parseInt(createHash('sha256').update(`msp-weekly-shoutout:${t.week_start}`).digest('hex').slice(0, 8), 16);
  // Shuffle the whole pool (sorted by id in SQL) once, then take the first ones not named elsewhere: a late-logged time
  // that changes another slide can only swap out a puzzler who just landed on that slide, never reshuffle the draw.
  const rand = rng(seed), order = [...pool];
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const picks = order.filter(r => !shown.has(r.player_id) && plainName(r.player)).slice(0, o.shoutouts ?? 3);

  // Who finished the biggest puzzle (owner 2026-10-26: a shoutout with their avatar on the week slide). Only results
  // whose every member is featurable come back from SQL; do-not-feature drops the whole result here.
  const bigRows = q['weekly-biggest'].rows, bigOk = new Set(bigRows.map(r => r.time_id));
  for (const r of bigRows) if (blocked.has(r.player_id)) bigOk.delete(r.time_id);
  const bigPeople = [...new Map(bigRows.filter(r => bigOk.has(r.time_id)).map(r => [r.player_id, r])).values()].slice(0, 4);
  const bigOne = bigPeople.length === 1 ? bigPeople[0] : undefined;
  const avatars = bigOne?.avatar ? await fetchBoxes([bigOne.avatar], 'puzzle_medium') : new Map<string, string>();

  // Last week's public events (owner 2026-11-30: last week only). A date typed into the name ("… 11/23/2026") goes.
  const dayRange = (a: string, b: string) => {
    const x = new Date(a + 'T00:00:00Z'), y = new Date(b + 'T00:00:00Z');
    return a === b ? md(x) : x.getUTCMonth() === y.getUTCMonth() ? `${x.getUTCDate()}–${md(y)}` : `${md(x)} – ${md(y)}`;
  };
  const events: EventRow[] = q['weekly-events'].rows.map(r => ({
    name: r.name.replace(/\s*[-–]?\s*\d{1,2}\/\d{1,2}\/\d{2,4}\s*$/, '').replace(/\s+\d{1,2} [A-Z][a-z]+ 20\d\d\s*$/, '').trim(), country: flagOk(r.country ?? undefined) ? r.country : undefined,
    place: r.is_online === 't' ? 'Online' : cityOf(r.location ?? ''), dates: dayRange(r.date_from, r.date_to),
    mspPuzzlers: num(r.msp_puzzlers), resultsRounds: num(r.results_rounds),
  }));

  // Solo records that fell (puzzles at least 20 puzzlers had solved before): the best-known ones with a featurable holder.
  const rec = q['weekly-records'].rows;
  // Shown: the best-known puzzle whose record fell, then the two biggest cuts among the 8 best-known (ep. 7 review: a
  // 3-second record was a weak example). Rows stay in best-known order.
  const recOk = rec.filter(r => r.puzzle_id && r.player_id && !blocked.has(r.player_id) && plainName(r.player ?? '')).slice(0, 8);
  const gain = (r: Record<string, string>) => num(r.prev_seconds) - num(r.seconds);
  // One piece count on the board (times of mixed sizes don't compare) and one row per holder, while there are enough (ep. 9 review: one puzzler held two of the three rows).
  const recPick = new Set(recOk.slice(0, 1)), byGain = recOk.slice(1).sort((a, b) => Number(b.pieces === recOk[0].pieces) - Number(a.pieces === recOk[0].pieces) || gain(b) - gain(a));
  for (const r of byGain) if (recPick.size < 3 && ![...recPick].some(x => x.player_id === r.player_id)) recPick.add(r);
  for (const r of byGain) if (recPick.size < 3) recPick.add(r);
  const recRows = recOk.filter(r => recPick.has(r));
  const appNews: AppNews[] = (() => {
    try { return (JSON.parse(readFileSync(join(ROOT, 'editorial/app-news.json'), 'utf8'))[t.week_start] ?? []) as AppNews[]; } catch { return []; }
  })();

  const imgs = await fetchBoxes([...recRows.map(r => r.image).filter((x): x is string => !!x), ...(bigRows[0]?.image ? [bigRows[0].image] : []), ...new Set([...top.map(r => r.image), ...picks.map(r => r.last_image), ...fast.map(r => r.image), ...active.map(r => r.image)].filter((x): x is string => !!x))]);
  for (const r of [...fast, ...active]) if (r.image) r.img = imgs.get(r.image);
  const spec: WeeklySpec = {
    key: 'weekly', season: o.season, episode: o.episode, segments: o.segments, question: o.question,
    weekStart: t.week_start, range, src: `Data: myspeedpuzzling.com · ${range}`,
    results: num(t.results), resultsPrev: num(t.results_prev), puzzlers: num(t.puzzlers), participants: num(t.participants), pieces: num(t.pieces),
    newPuzzlers: num(t.new_puzzlers), newPuzzlersPrev: num(t.new_puzzlers_prev ?? 0), personalBests: num(t.personal_bests),
    days: days.map(d => ({ weekday: d.weekday, day: d.day, results: num(d.results) })),
    median500s: num(days[0].week_median_solo500_s), solo500Results: num(days[0].week_solo500_results),
    top: top.map(r => ({ puzzle: r.puzzle, brand: r.brand, pieces: num(r.pieces), solvers: num(r.solvers_week), img: imgs.get(r.image)!,
      event: r.event_name && num(r.event_solvers) >= num(r.solvers_week) / 4 ? { name: r.event_name, solvers: num(r.event_solvers) } : undefined })),
    fast, active,
    shout: picks.map(r => ({ person: person(r), results: num(r.results), seconds: r.shown_seconds ? num(r.shown_seconds) : undefined, kind: r.shown_type as Kind, puzzle: r.last_puzzle, brand: r.last_brand, pieces: num(r.last_pieces), img: r.last_image ? imgs.get(r.last_image) : undefined })),
    poolSize: q['weekly-pool'].rows.length,
    events, appNews,
    records: { broken: num(rec[0]?.broken ?? 0), allBroken: num(rec[0]?.all_broken ?? 0),
      rows: recRows.map((r): RecordRow => ({ puzzle: r.puzzle, brand: r.brand, pieces: num(r.pieces), solvers: num(r.solvers), seconds: num(r.seconds), prevSeconds: num(r.prev_seconds), person: person(r), img: r.image ? imgs.get(r.image) : undefined })) },
    week: { hours: num(f.hours), countries: num(t.participant_countries), puzzles: num(f.puzzles), firstEver: num(f.first_ever_puzzles), added: num(f.puzzles_added),
      biggest: { puzzle: f.biggest_puzzle, brand: f.biggest_brand, pieces: num(f.biggest_pieces), people: bigPeople.map(person),
        seconds: bigOne?.seconds ? num(bigOne.seconds) : undefined, img: bigRows[0]?.image ? imgs.get(bigRows[0].image) : undefined,
        avatar: bigOne?.avatar ? avatars.get(bigOne.avatar) : undefined }, firstAttemptPct: num(f.solo_first_attempt_pct) },
  };
  return { spec, facts: q };
}
