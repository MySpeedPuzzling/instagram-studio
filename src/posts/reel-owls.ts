// Data for the Reel "Puzzle o'clock" (2026-11-25, owner: "some random Reel to show the audience what we can do"; idea
// C1 night owls from brainstorm-2026-10, told as a 24-hour dial instead of the thin speed claim). From
// queries/bs-stopwatch-hours.sql: finished stopwatch sessions of public profiles in Central European countries, by
// local start hour (Europe/Prague). Aggregate only. `fresh: true` re-queries production.
import { query } from '../data/db.ts';

export interface ReelOwlsSpec {
  hours: number[];          // sessions started in each local hour 0–23
  total: number;
  peakHour: number;
  owls: number;             // sessions started 02:00–04:59
  queriedAt: string;
}

/** The night-owl window (local hours, inclusive). */
export const OWL_HOURS = [2, 3, 4] as const;

export function reelOwlsSpec(o: { fresh: boolean }): { spec: ReelOwlsSpec; facts: Record<string, unknown> } {
  const q = query('bs-stopwatch-hours', { fresh: o.fresh });
  const hours = Array.from({ length: 24 }, (_, hr) => Number(q.rows.find(r => Number(r.local_hour) === hr)?.sessions ?? 0));
  const peak = Math.max(...hours);
  const spec: ReelOwlsSpec = {
    hours,
    total: hours.reduce((a, b) => a + b, 0),
    peakHour: hours.indexOf(peak),
    owls: OWL_HOURS.reduce((a, hr) => a + hours[hr], 0),
    queriedAt: q.queried_at,
  };
  return { spec, facts: { 'bs-stopwatch-hours': q } };
}
