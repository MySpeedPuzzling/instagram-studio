// Fits icons, flags and other art into jigsaw pieces: the real shape of the art against the real outline of the piece,
// with a guaranteed gap all round, so nothing touches a knob, a bite or the edge (owner, 2026-12-14).
import { generateJigsaw, sampleOutline, type Jigsaw, type JigsawOptions, type Piece, type Point } from './jigsaw.ts';

/** The art's convex outline in its own box (0..1), from tools/icon-hulls.ts or DISC. */
export type Hull = Point[];
export const DISC: Hull = Array.from({ length: 32 }, (_, i) => [0.5 + 0.5 * Math.cos((i / 16) * Math.PI), 0.5 + 0.5 * Math.sin((i / 16) * Math.PI)]);

export interface Fit { x: number; y: number; px: number; gap: number }

export function convexHull(points: Point[]): Point[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (ps: Point[]) => {
    const h: Point[] = [];
    for (const q of ps) { while (h.length > 1 && turn(h.at(-2)!, h.at(-1)!, q) <= 0) h.pop(); h.push(q); }
    return h.slice(0, -1);
  };
  return [...half(p), ...half([...p].reverse())];
}

/** Evenly spaced points along a closed polygon, relative to the centre of the art's box. */
function rim(hull: Hull, n = 48): Point[] {
  const seg = hull.map((a, i) => { const b = hull[(i + 1) % hull.length]; return { a, b, l: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
  const total = seg.reduce((s, e) => s + e.l, 0), out: Point[] = [];
  let i = 0, done = 0;
  for (let k = 0; k < n; k++) {
    const d = (k / n) * total;
    while (i < seg.length - 1 && done + seg[i].l < d) done += seg[i++].l;
    const { a, b, l } = seg[i], u = l ? (d - done) / l : 0;
    out.push([a[0] + (b[0] - a[0]) * u - 0.5, a[1] + (b[1] - a[1]) * u - 0.5]);
  }
  return out;
}

/** Distance from a point to the piece outline, negative outside the piece. */
function inside(x: number, y: number, poly: Point[]): number {
  let best = Infinity, odd = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j], [bx, by] = poly[i], dx = bx - ax, dy = by - ay;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, (x - ax - u * dx) ** 2 + (y - ay - u * dy) ** 2);
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd;
  }
  return odd ? Math.sqrt(best) : -Math.sqrt(best);
}

/** Centre of a piece's visible body (knobs and bites included). */
export function bodyCentre(p: Piece): Point {
  const pts = sampleOutline(p.outline);
  let a = 0, cx = 0, cy = 0;
  pts.forEach(([x, y], i) => { const [u, w] = pts[(i + 1) % pts.length], k = x * w - u * y; a += k; cx += (x + u) * k; cy += (y + w) * k; });
  return [cx / (3 * a), cy / (3 * a)];
}

/** The best spot for art of a given size: at the body's centre, moved only as far as the wanted gap needs. */
export function place(p: Piece, hull: Hull, px: number, want: number, steps = 10): Fit {
  const poly = sampleOutline(p.outline, steps), pts = rim(hull), [bx, by] = bodyCentre(p), size = Math.min(p.bbox.width, p.bbox.height);
  const gapAt = (x: number, y: number, floor: number) => {
    let g = Infinity;
    for (const [hx, hy] of pts) { g = Math.min(g, inside(x + hx * px, y + hy * px, poly)); if (g < floor) break; }
    return g;
  };
  const enough = want * 1.15, PULL = 0.3;
  let best = { x: bx, y: by, gap: gapAt(bx, by, -Infinity) }, score = Math.min(best.gap, enough);
  for (let step = size / 14; step > size / 400; step /= 2) {
    const from = best;
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
      const x = from.x + i * step, y = from.y + j * step, pull = PULL * Math.hypot(x - bx, y - by), gap = gapAt(x, y, score + pull);
      if (Math.min(gap, enough) - pull > score) { score = Math.min(gap, enough) - pull; best = { x, y, gap }; }
    }
  }
  return { ...best, px };
}

/** Art on several pieces at one shared size: the largest up to `max` that keeps `gap` px to every edge. */
export function fitAll(pieces: Piece[], hulls: Hull[], max: number, gap: number, steps = 10): Fit[] {
  const at = (px: number) => { const out: Fit[] = []; for (let i = 0; i < pieces.length; i++) { const f = place(pieces[i], hulls[i], px, gap, steps); if (f.gap < gap) return null; out.push(f); } return out; };
  let hit = at(max);
  if (hit) return hit;
  let lo = max * 0.3, hi = max;
  for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2, f = at(mid); if (f) { hit = f; lo = mid; } else hi = mid; }
  if (!hit) throw new Error(`fit: no room for the art with a ${gap} px gap`);
  return hit;
}

/** The cut (seed) that leaves the art the most room, so no icon lands between two opposite bites. */
export function roomiestCut(o: Omit<JigsawOptions, 'seed'>, use: (j: Jigsaw) => Piece[], hulls: Hull[], max: number, gap: number, seeds = 800): { jig: Jigsaw; fits: Fit[]; seed: number } {
  let best: { seed: number; px: number } = { seed: 1, px: 0 };
  for (let seed = 1; seed <= seeds && best.px < max; seed++) {
    const ps = use(generateJigsaw({ ...o, seed }));
    // Cheap test first: can this cut beat the best one at all?
    if (best.px && ps.some((p, i) => place(p, hulls[i], best.px + 0.5, gap, 4).gap < gap)) continue;
    try { best = { seed, px: fitAll(ps, hulls, max, gap, 4)[0].px }; } catch { /* a cut with no room at all */ }
  }
  const jig = generateJigsaw({ ...o, seed: best.seed });
  return { jig, seed: best.seed, fits: fitAll(use(jig), hulls, max, gap) };
}
