// Background publisher (launchd job com.msp-instagram.publisher, every 10 min; a run missed while the Mac slept runs
// on wake). Deterministic, no LLM: it publishes only drafts the owner approved for a time (status `scheduled`), through
// src/publish/publish.ts (preflight, caption lint, data age, quota, idempotent). Owner decision 2026-12-08.
//
// Per due draft, in scheduled order:
//   1. publish_policy.catch_up: a missed slot goes out as soon as the Mac is back, between 08:00 and 22:00 (without it,
//      publish.ts refuses posts more than 6 h late and marks them needs_reschedule);
//   2. one post per series: a draft whose tags.series had a post in the last min_gap_hours (default 18) waits;
//   3. publish_policy.eligibility_handles: each featured player is re-checked on production (read-only role):
//      public profile, not opted out of rankings, not in content/do-not-feature.json. A failed check holds the draft
//      (needs_reschedule) for the owner;
//   (0. publish_policy.refresh, from 9 h before the slot: data that would be over 24 h old at the slot is queried again
//      and the slides re-rendered by tools/draft.ts --refresh-scheduled; if more than small numbers changed, the draft
//      is held for the owner with hours to spare;)
//   4. publish, then schedule the unattended +24 h / +48 h checks (a Story: one check at +22 h, before it expires)
//      from tools/scheduled/prompts/post-check.txt, and notify the owner.
//
//   node tools/scheduled/publisher.ts            # what launchd runs
//   node tools/scheduled/publisher.ts --dry-run [--now 2026-12-12T09:00:00+01:00]  # what would happen, changes nothing
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runSql } from '../../src/data/db.ts';
import { addFeedback, listDrafts, loadDraft, saveDraft, transition, type Draft } from '../../src/drafts/model.ts';
import { factsAge, publishDraft } from '../../src/publish/publish.ts';
import { ROOT } from '../../src/render/server.ts';
import { openStore } from '../../src/store/db.ts';

const DRY = process.argv.includes('--dry-run');
// --now <iso>: pretend it's that time (only with --dry-run, for testing the schedule)
const NOW_ARG = process.argv.indexOf('--now');
const NOW = DRY && NOW_ARG > 0 ? new Date(process.argv[NOW_ARG + 1]) : new Date();
const local = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, '0');
  const off = -d.getTimezoneOffset();
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00${off >= 0 ? '+' : '-'}${p(Math.floor(Math.abs(off) / 60))}:${p(Math.abs(off) % 60)}`;
};
const log = (m: string) => console.log(`${local(new Date()).slice(0, 16).replace('T', ' ')} ${m}`);
const notify = (m: string) => {
  if (DRY) return;
  try { execFileSync('osascript', ['-e', `display notification ${JSON.stringify(m)} with title "MSP Instagram publisher"`]); } catch { /* no GUI session */ }
};

/** Hours since the last published post of this series, or Infinity. */
function hoursSinceSeries(series: string, now: Date): number {
  const db = openStore();
  const ids = new Set(listDrafts().filter(d => d.status === 'published' && String(d.tags?.series ?? '') === series).map(d => d.id));
  let last = 0;
  for (const r of db.prepare(`SELECT draft_id, published_at FROM publish_log WHERE status = 'published' AND published_at IS NOT NULL`).all() as any[]) {
    if (ids.has(r.draft_id)) last = Math.max(last, Date.parse(r.published_at));
  }
  return last ? (now.getTime() - last) / 3_600_000 : Infinity;
}

/** Re-check featured players on production. Returns problems (empty = all eligible). */
function eligibility(handles: string[]): string[] {
  const bad = handles.filter(h => !/^[a-z0-9._]{1,30}$/i.test(h));
  if (bad.length) return [`invalid handle(s): ${bad.join(', ')}`];
  const where = handles.map(h => `instagram ILIKE '%${h}%'`).join(' OR ');
  const rows = runSql(`SELECT id, instagram, is_private, ranking_opted_out FROM player WHERE ${where} LIMIT 50;`, 'eligibility check');
  const norm = (s: string) => s.trim().replace(/[?#].*$/, '').replace(/\/+$/, '').replace(/^.*instagram\.com\//i, '').replace(/^@/, '').toLowerCase();
  const dnfFile = join(ROOT, 'content/do-not-feature.json');
  const dnf = new Set<string>(existsSync(dnfFile) ? JSON.parse(readFileSync(dnfFile, 'utf8')).player_ids ?? [] : []);
  const problems: string[] = [];
  for (const h of handles) {
    const hit = rows.filter(r => norm(r.instagram ?? '') === h.toLowerCase());
    if (hit.length !== 1) { problems.push(`${h}: ${hit.length} MSP profiles with this handle`); continue; }
    const p = hit[0];
    if (p.is_private !== 'f') problems.push(`${h}: profile is private`);
    if (p.ranking_opted_out !== 'f') problems.push(`${h}: opted out of rankings`);
    if (dnf.has(p.id)) problems.push(`${h}: in do-not-feature`);
  }
  return problems;
}

/** Write the check prompt from the template and install its launchd job. */
function scheduleCheck(d: Draft, permalink: string, publishedAt: Date, hours: number, kind: string) {
  const at = new Date(publishedAt.getTime() + hours * 3_600_000);
  const name = `${d.id}-${hours}`;
  const tpl = readFileSync(join(ROOT, 'tools/scheduled/prompts/post-check.txt'), 'utf8');
  const fill: Record<string, string> = {
    KIND: kind, HOURS: String(hours), ID: d.id, TITLE: d.title, FORMAT: d.format, PERMALINK: permalink,
    PUBLISHED: local(publishedAt).replace('T', ' ').slice(0, 16), REPORT: `content/reports/${d.id}-check-${hours}h.md`,
    MODE: String(d.tags?.reel_mode ?? ''), SERIES: String(d.tags?.series ?? ''), NOTE: d.publish_policy?.check_note ?? '',
  };
  writeFileSync(join(ROOT, `var/scheduled/prompt-${name}.txt`), tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k] ?? ''));
  execFileSync(join(ROOT, 'tools/scheduled/schedule.sh'),
    ['check', name, String(at.getMonth() + 1), String(at.getDate()), String(at.getHours()), String(at.getMinutes())], { stdio: 'inherit' });
  return `${name} ${local(at).slice(5, 16).replace('T', ' ')}`;
}

/** Publishing-day data refresh (publish_policy.refresh). Failures are retried every 25 min until the slot, then the draft is held. */
const REFRESH_HOURS = 9;
function refresh(d: Draft, now: Date) {
  const slot = new Date(d.scheduled_for!), atPublish = slot > now ? slot : now;
  if (slot.getTime() - now.getTime() > REFRESH_HOURS * 3_600_000 || factsAge(d.id, atPublish).ok) return;
  if (DRY) { log(`${d.id}: would refresh its data first (${d.publish_policy!.refresh})`); return; }
  const mark = join(ROOT, `var/scheduled/refresh-failed-${d.id}`);
  const isDue = slot <= now;
  if (!isDue && existsSync(mark) && now.getTime() - statSync(mark).mtimeMs < 25 * 60_000) return;
  const r = spawnSync(process.execPath, [join(ROOT, 'tools/draft.ts'), d.publish_policy!.refresh!, '--id', d.id, '--refresh-scheduled'], { cwd: ROOT, encoding: 'utf8', timeout: 8 * 60_000 });
  const said = `${r.stdout ?? ''}\n${r.stderr ?? ''}`.split('\n').filter(l => l.trim() && !/ExperimentalWarning|trace-warnings/.test(l)).slice(-3).join(' | ').slice(0, 600);
  if (r.status === 0) { rmSync(mark, { force: true }); log(`${d.id}: ${said}`); notify(`${d.title}: data refreshed, still on time.`); return; }
  if (r.status !== 3 && !isDue) { writeFileSync(mark, said); log(`${d.id}: refresh failed, will retry: ${said}`); return; }
  const held = loadDraft(d.id);
  transition(held, 'needs_reschedule'); saveDraft(held); rmSync(mark, { force: true });
  addFeedback(d.id, { author: 'claude', kind: 'comment', text: `background publisher held it, data refresh: ${said}` });
  log(`${d.id}: HELD, data refresh: ${said}`);
  notify(`Held ${d.title}: fresh data changed the post. See the review app.`);
}

async function main() {
  const now = NOW;
  for (const d of listDrafts().filter(x => x.status === 'scheduled' && x.scheduled_for && x.publish_policy?.refresh)) refresh(d, now);
  const due = listDrafts()
    .filter(d => d.status === 'scheduled' && d.scheduled_for && Date.parse(d.scheduled_for) <= now.getTime())
    .sort((a, b) => Date.parse(a.scheduled_for!) - Date.parse(b.scheduled_for!));
  if (!due.length) return;
  const publishedNow = new Map<string, number>();  // series → this run's publish time (so --dry-run shows the spacing too)
  for (const d0 of due) {
    const d = loadDraft(d0.id);
    const pol = d.publish_policy ?? {};
    const late = (now.getTime() - Date.parse(d.scheduled_for!)) / 3_600_000;
    const series = String(d.tags?.series ?? '');
    const gap = pol.min_gap_hours ?? (pol.catch_up ? 18 : 0);
    if (series && gap > 0) {
      const since = publishedNow.has(series) ? 0 : hoursSinceSeries(series, now);
      if (since < gap) { log(`${d.id}: waits, last "${series}" post ${since.toFixed(1)} h ago (min ${gap} h)`); continue; }
    }
    if (late > 0.5 && pol.catch_up && (now.getHours() < 8 || now.getHours() >= 22)) {
      log(`${d.id}: late (${late.toFixed(1)} h), waits for daytime (08–22) to catch up`); continue;
    }
    if (pol.eligibility_handles?.length) {
      let problems: string[];
      try { problems = eligibility(pol.eligibility_handles); } catch (e) { log(`${d.id}: eligibility check failed to run, retry next time: ${(e as Error).message}`); continue; }
      if (problems.length) {
        log(`${d.id}: HELD, eligibility: ${problems.join('; ')}`);
        if (!DRY) {
          transition(d, 'needs_reschedule'); saveDraft(d);
          addFeedback(d.id, { author: 'claude', kind: 'comment', text: `background publisher held it: ${problems.join('; ')}` });
        }
        notify(`Held ${d.title}: a featured player is no longer eligible. See the review app.`);
        continue;
      }
      if (!DRY) {
        const f = join(ROOT, 'content/drafts', d.id, 'facts.json');
        const facts = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
        facts.eligibility_checked_at = local(now);
        writeFileSync(f, JSON.stringify(facts, null, 1) + '\n');
      }
    }
    if (late > 6 && pol.catch_up) {
      log(`${d.id}: ${late.toFixed(1)} h late, catch_up: publishing now`);
      if (!DRY) { d.scheduled_for = local(now); saveDraft(d); }
    }
    if (DRY) { log(`${d.id}: would publish now (${late.toFixed(1)} h after its slot)`); if (series) publishedNow.set(series, now.getTime()); continue; }
    let res: string;
    try { res = await publishDraft(d.id); } catch (e) {
      res = `FAILED: ${(e as Error).message}`;
    }
    log(`${d.id}: ${res}`);
    const after = loadDraft(d.id);
    if (series && after.status === 'published') publishedNow.set(series, Date.now());
    if (after.status === 'published' && after.permalink && res.startsWith('published')) {
      const at = new Date();
      const kind = d.format === 'reel' && String(d.tags?.reel_mode ?? '').startsWith('trial') ? 'Trial Reel' : d.format;
      const checks = d.format === 'story' ? [scheduleCheck(after, after.permalink, at, 22, kind)]
        : [scheduleCheck(after, after.permalink, at, 24, kind), scheduleCheck(after, after.permalink, at, 48, kind)];
      log(`${d.id}: checks ${checks.join(', ')}`);
      notify(`Published ${d.title}. Checks scheduled.`);
    } else {
      notify(`${d.title}: ${res.slice(0, 120)}`);
    }
  }
}

main().catch(e => { log(`publisher error: ${(e as Error).message}`); notify(`Publisher error: ${(e as Error).message.slice(0, 120)}`); process.exit(1); });
