// Publishing-day data refresh of an approved, scheduled draft (publish_policy.refresh). The owner approved the wording,
// so a refresh may only move numbers a little: every sentence, label and list item must stay the same. List items may
// change places (a ranking re-sorted by fresh data). Anything else goes back to the owner.
const NUMBER = /\d[\d ]*(?:\.\d+)?/g;

/** Text cut into sentences and list items, with the numbers taken out: item wording → the numbers of each occurrence. */
function items(texts: string[]): Map<string, number[][]> {
  const out = new Map<string, number[][]>();
  for (const raw of texts.flatMap(t => t.split(/\n|[.,:;?!]\s+/))) {
    const item = raw.trim().replace(/[.,:;?!]+$/, '');
    if (!item) continue;
    const key = item.replace(NUMBER, '#'), nums = (item.match(NUMBER) ?? []).map(n => +n.replace(/ /g, ''));
    out.set(key, [...(out.get(key) ?? []), nums].sort((a, b) => a.reduce((d, v, i) => d || v - b[i], 0)));
  }
  return out;
}

export interface Comparison { ok: boolean; problems: string[]; moved: string[] }

/** May the fresh texts (caption, alt texts) replace the approved ones without asking? Numbers may move by 2 or by 5 %. */
export function compareWording(approved: string[], fresh: string[]): Comparison {
  const a = items(approved), b = items(fresh), problems: string[] = [], moved: string[] = [];
  for (const k of a.keys()) if (!b.has(k)) problems.push(`gone: "${k}"`);
  for (const [k, next] of b) {
    const prev = a.get(k);
    if (!prev) { problems.push(`new: "${k}"`); continue; }
    if (prev.length !== next.length) { problems.push(`appears ${next.length}× instead of ${prev.length}×: "${k}"`); continue; }
    next.forEach((nums, i) => nums.forEach((v, j) => {
      const old = prev[i][j], d = Math.abs(v - old);
      if (d === 0) return;
      (d > Math.max(2, Math.abs(old) * 0.05) ? problems : moved).push(`${old} → ${v} in "${k}"`);
    }));
  }
  return { ok: !problems.length, problems, moved };
}
