// SP1 · looping loading spinner for the MySpeedPuzzling iOS + Android apps (requested 2026-12-05 by the app session).
//
//   node lab/spinner/build.ts            → content/labs/SP1/<candidate>/… + content/labs/SP1/index.html
//
// Candidates (all endless loops, constant speed across the seam, 192×192 px = 3x of 64 pt, transparent):
//   A sweep  the exact logo (rig of assets/brand/speedpuzzling-logo.svg); the minute hand and its ghost trail turn one
//            lap per cycle around the dial pivot. Frame 0 is the untouched logo.
//   B orbit  the exact logo, unmoved, inside a brand-red arc ($primary #fe696a) that orbits on a faint track.
//   C dial   no logo: 12 rounded dial ticks; a brand-red head sweeps round and leaves a fading trail.
//
// Per candidate: frames/ (PNG + alpha, palette-quantised), .webp, .apng, .json (Lottie), preview.mp4 (5 s on white),
// static.png ("reduce motion"). The Lottie of A/B carries the logo as an embedded PNG (the mark has gradients and
// luminance masks); everything that moves is vector. The script renders each Lottie with lottie-web and compares it
// with the PNG frames.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { rigInfo } from '../../src/design/logo-rig.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = join(ROOT, 'content/labs/SP1');
const RIG_SVG = readFileSync(join(ROOT, 'assets/brand/speedpuzzling-logo-rig.svg'), 'utf8');
const RIG = rigInfo();
const PIVOT = { x: RIG.dial.cx, y: RIG.dial.cy };
const VB = { w: 7624.51, h: 6739.65 };

const S = 192;            // canvas px
const FPS = 24;            // 24 frames = 1.0 s per cycle keeps every PNG sequence under ~200 KB
const RED = '#fe696a';    // speedpuzzling.cz assets/styles/_variables.scss $primary
const INK = '#2C3679';    // logo navy

type Cand = { id: string; name: string; line: string; frames: number; svg: (phase: number, size: number) => string; lottie: () => object };

// ── the logo ────────────────────────────────────────────────────────────────────────────────────────────────────
/** The rig's inner markup (defs + logo), with optional minute-hand angle and hidden parts. Nothing else is touched. */
function rigInner(o: { minuteDeg?: number; hide?: string[] } = {}): string {
  let s = RIG_SVG.slice(RIG_SVG.indexOf('>', RIG_SVG.indexOf('<svg')) + 1, RIG_SVG.lastIndexOf('</svg>'));
  if (o.minuteDeg) {
    const tr = ` transform="rotate(${o.minuteDeg} ${PIVOT.x} ${PIVOT.y})"`;
    for (const id of ['hand-minute', 'trails']) s = s.replace(`<g id="${id}">`, `<g id="${id}"${tr}>`);
  }
  for (const id of o.hide ?? []) {
    if (!s.includes(`<g id="${id}">`)) throw new Error(`no part ${id}`);
    s = s.replace(`<g id="${id}">`, `<g id="${id}" display="none">`);
  }
  return s;
}
const ROOT_ATTRS = 'shape-rendering="geometricPrecision" fill-rule="evenodd" clip-rule="evenodd"';
/** The logo placed in the 192 canvas: width w (px), centred on the point (cx, cy) of the logo's viewBox. */
function logoPlaced(inner: string, w: number, c = { x: VB.w / 2, y: VB.h / 2 }) {
  const k = w / VB.w, x = S / 2 - c.x * k, y = S / 2 - c.y * k;
  return { svg: `<svg x="${x}" y="${y}" width="${VB.w * k}" height="${VB.h * k}" viewBox="0 0 ${VB.w} ${VB.h}" ${ROOT_ATTRS}>${inner}</svg>`, k, x, y };
}
const wrap = (body: string, size: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${S} ${S}">${body}</svg>`;

// A: logo 184 px wide (4 px air left/right), centred in its box.
const A_W = 184;
// B: logo inside the ring. The ring hugs the logo's smallest enclosing circle (computed from its alpha, see main()).
const RING = { r: 87, w: 7, arc: 90, trackAlpha: 0.16 };
let B_FIT = { w: 0, c: { x: 0, y: 0 } };

// ── C: the dial ────────────────────────────────────────────────────────────────────────────────────────────────
const DIAL = { rIn: 62, rOut: 82, w: 13, base: 0.15, decay: 180, rise: 30 };
/** Tick strength by the angle (deg) the head has gone past it: full at the head, linear fade over `decay`, a short
 *  linear rise over `rise` before the head reaches it (so no tick switches on in one frame). Periodic in 360°. */
function tickAlpha(delta: number): number {
  const d = ((delta % 360) + 360) % 360, b = DIAL.base;
  if (d <= DIAL.decay) return 1 - (1 - b) * d / DIAL.decay;
  if (d >= 360 - DIAL.rise) return b + (1 - b) * (d - (360 - DIAL.rise)) / DIAL.rise;
  return b;
}
const polar = (r: number, deg: number) => { const a = (deg - 90) * Math.PI / 180; return [S / 2 + r * Math.cos(a), S / 2 + r * Math.sin(a)]; };

// ── candidates ──────────────────────────────────────────────────────────────────────────────────────────────────
const f3 = (n: number) => +n.toFixed(3);
const CANDS: Cand[] = [
  {
    id: 'A-sweep', name: 'A · Sweep', frames: 24,
    line: 'the exact logo; its minute hand and ghost trail run one lap per 1.0 s (frame 0 = the untouched logo)',
    svg: (p, size) => wrap(logoPlaced(rigInner({ minuteDeg: 360 * p }), A_W).svg, size),
    lottie: () => {
      const N = 24, pl = logoPlaced('', A_W);
      const under = asset('under');
      const part = (id: string) => partPaths(id);
      const fills = (ps: Array<{ d: string; fill: string; opacity: number }>) => ps.map(pp => group(pp.d, pp.fill, pp.opacity));
      // Lottie draws the first item on top: hour hand, then (trails above the minute hand, as in the source order).
      const spin = { ty: 'gr', nm: 'minute+trails', it: [...fills([...part('trails')].reverse()), ...fills(part('hand-minute')), trf(PIVOT, linearKf(N, 0, 360))] };
      return lottieDoc('A · Sweep', N, [under.asset], [
        shapeLayer(1, 'hands', [...fills(part('hand-hour')), spin], { p: [pl.x, pl.y], s: pl.k * 100 }, N),
        imageLayer(2, 'logo (hands hidden)', under.id, N),
      ]);
    },
  },
  {
    id: 'B-orbit', name: 'B · Orbit', frames: 24,
    line: 'the exact logo, unmoved, inside a brand-red arc that orbits once per 1.0 s on a faint red track',
    svg: (p, size) => {
      const a0 = 360 * p, [x0, y0] = polar(RING.r, a0), [x1, y1] = polar(RING.r, a0 + RING.arc);
      return wrap(
        `<circle cx="${S / 2}" cy="${S / 2}" r="${RING.r}" fill="none" stroke="${RED}" stroke-opacity="${RING.trackAlpha}" stroke-width="${RING.w}"/>` +
        `<path d="M${f3(x0)} ${f3(y0)}A${RING.r} ${RING.r} 0 0 1 ${f3(x1)} ${f3(y1)}" fill="none" stroke="${RED}" stroke-width="${RING.w}" stroke-linecap="round"/>` +
        logoPlaced(rigInner(), B_FIT.w, B_FIT.c).svg, size);
    },
    lottie: () => {
      const N = 24;
      const logo = asset('logo');
      const ring = (nm: string, alpha: number, trim?: number) => ({
        ty: 'gr', nm, it: [
          { ty: 'el', d: 1, p: { a: 0, k: [0, 0] }, s: { a: 0, k: [2 * RING.r, 2 * RING.r] } },
          ...(trim ? [{ ty: 'tm', s: { a: 0, k: 0 }, e: { a: 0, k: trim }, o: { a: 0, k: 0 }, m: 1 }] : []),
          stroke(RED, alpha, RING.w),
          trf({ x: 0, y: 0 }, trim ? linearKf(N, 0, 360) : undefined),
        ],
      });
      return lottieDoc('B · Orbit', N, [logo.asset], [
        imageLayer(1, 'logo', logo.id, N),
        shapeLayer(2, 'ring', [ring('arc', 1, (RING.arc / 360) * 100), ring('track', RING.trackAlpha)], { p: [S / 2, S / 2], s: 100 }, N),
      ]);
    },
  },
  {
    id: 'C-dial', name: 'C · Dial', frames: 24,
    line: 'no logo: 12 rounded stopwatch ticks; a brand-red head sweeps round once per 1.0 s and leaves a fading trail',
    svg: (p, size) => wrap(Array.from({ length: 12 }, (_, k) => {
      const deg = k * 30, [x0, y0] = polar(DIAL.rIn, deg), [x1, y1] = polar(DIAL.rOut, deg);
      return `<line x1="${f3(x0)}" y1="${f3(y0)}" x2="${f3(x1)}" y2="${f3(y1)}" stroke="${RED}" stroke-opacity="${f3(tickAlpha(360 * p - deg))}" stroke-width="${DIAL.w}" stroke-linecap="round"/>`;
    }).join(''), size),
    lottie: () => {
      const N = 24;
      const ticks = Array.from({ length: 12 }, (_, k) => {
        const deg = k * 30, [x0, y0] = polar(DIAL.rIn, deg), [x1, y1] = polar(DIAL.rOut, deg);
        // Opacity keyframes at every corner of tickAlpha (and the loop ends); linear in between = the same curve.
        const corners = [0, DIAL.decay, 360 - DIAL.rise].map(d => ((deg + d) % 360) / 360 * N);
        const ts = [...new Set([0, N, ...corners].map(t => f3(t)))].sort((a, b) => a - b);
        const kf = ts.map((t, i) => ({ t, s: [f3(tickAlpha(360 * t / N - deg) * 100)], ...(i < ts.length - 1 ? LIN : {}) }));
        return { ty: 'gr', nm: `tick-${k || 12}`, it: [
          { ty: 'sh', ks: { a: 0, k: { c: false, v: [[x0, y0], [x1, y1]], i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]] } } },
          { ...stroke(RED, 1, DIAL.w), o: { a: 1, k: kf } },
          trf({ x: 0, y: 0 }),
        ] };
      });
      return lottieDoc('C · Dial', N, [], [shapeLayer(1, 'ticks', ticks, { p: [0, 0], s: 100 }, N)]);
    },
  },
];

// ── Lottie helpers ──────────────────────────────────────────────────────────────────────────────────────────────
const LIN = { i: { x: [1], y: [1] }, o: { x: [0], y: [0] } };
const linearKf = (N: number, from: number, to: number) => ({ a: 1, k: [{ t: 0, s: [from], ...LIN }, { t: N, s: [to] }] });
const rgb = (hex: string) => [1, 3, 5].map(i => f3(parseInt(hex.slice(i, i + 2), 16) / 255));
const stroke = (c: string, alpha: number, w: number) => ({ ty: 'st', c: { a: 0, k: [...rgb(c), 1] }, o: { a: 0, k: alpha * 100 }, w: { a: 0, k: w }, lc: 2, lj: 2, ml: 4 });
function trf(pivot: { x: number; y: number }, r?: object) {
  return { ty: 'tr', p: { a: 0, k: [pivot.x, pivot.y] }, a: { a: 0, k: [pivot.x, pivot.y] }, s: { a: 0, k: [100, 100] },
    r: r ?? { a: 0, k: 0 }, o: { a: 0, k: 100 }, sk: { a: 0, k: 0 }, sa: { a: 0, k: 0 } };
}
function group(d: string, fill: string, opacity: number) {
  return { ty: 'gr', it: [...svgPathToLottie(d).map(k => ({ ty: 'sh', ks: { a: 0, k } })),
    { ty: 'fl', c: { a: 0, k: [...rgb(fill), 1] }, o: { a: 0, k: f3(opacity * 100) }, r: 1 }, trf({ x: 0, y: 0 })] };
}
const ks = (p: number[], s: number) => ({ o: { a: 0, k: 100 }, r: { a: 0, k: 0 }, p: { a: 0, k: [...p, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 0, k: [s, s, 100] } });
const shapeLayer = (ind: number, nm: string, shapes: object[], t: { p: number[]; s: number }, N: number) =>
  ({ ddd: 0, ind, ty: 4, nm, sr: 1, ks: ks(t.p, t.s), ao: 0, shapes, ip: 0, op: N, st: 0, bm: 0 });
const imageLayer = (ind: number, nm: string, refId: string, N: number) =>
  ({ ddd: 0, ind, ty: 2, nm, refId, sr: 1, ks: ks([0, 0], 100), ao: 0, ip: 0, op: N, st: 0, bm: 0 });
const lottieDoc = (nm: string, N: number, assets: object[], layers: object[]) =>
  ({ v: '5.7.4', fr: FPS, ip: 0, op: N, w: S, h: S, nm: `MSP spinner ${nm}`, ddd: 0, assets, layers, markers: [] });
const ASSET_PNGS: Record<string, Buffer> = {};
function asset(id: string) {
  const png = ASSET_PNGS[id];
  if (!png) throw new Error(`asset ${id} not rendered`);
  return { id, asset: { id, w: S, h: S, u: '', p: `data:image/png;base64,${png.toString('base64')}`, e: 1 } };
}
/** The rig paths of a part, with fill and opacity. */
function partPaths(id: string) {
  const start = RIG_SVG.indexOf(`<g id="${id}">`);
  let depth = 0, end = -1;
  for (const m of RIG_SVG.slice(start).matchAll(/<\/?g\b[^>]*>/g)) { depth += m[0][1] === '/' ? -1 : 1; if (!depth) { end = start + m.index + m[0].length; break; } }
  return [...RIG_SVG.slice(start, end).matchAll(/<path\b([^>]*)\/>/g)].map(m => {
    const a = (n: string) => m[1].match(new RegExp(` ${n}="([^"]*)"`))?.[1];
    if (a('mask') || a('fill-rule') === 'evenodd') throw new Error(`${id}: unexpected path attrs`);
    return { d: a('d')!, fill: a('fill')!, opacity: Number(a('fill-opacity') ?? 1) };
  });
}
/** SVG path (M, m, L, l, H, h, V, v, C, c, Z) → Lottie bezier shapes, one per subpath. */
function svgPathToLottie(d: string) {
  const toks = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g)!;
  const out: Array<{ c: boolean; v: number[][]; i: number[][]; o: number[][] }> = [];
  let cur: typeof out[number] | null = null, x = 0, y = 0, cmd = '', k = 0;
  const num = () => Number(toks[k++]);
  const start = (nx: number, ny: number) => { cur = { c: false, v: [[nx, ny]], i: [[0, 0]], o: [[0, 0]] }; out.push(cur); x = nx; y = ny; };
  const lineTo = (nx: number, ny: number) => { cur!.v.push([nx, ny]); cur!.i.push([0, 0]); cur!.o.push([0, 0]); x = nx; y = ny; };
  while (k < toks.length) {
    if (/[a-zA-Z]/.test(toks[k])) cmd = toks[k++];
    const rel = cmd === cmd.toLowerCase();
    switch (cmd.toUpperCase()) {
      case 'M': { const nx = num() + (rel ? x : 0), ny = num() + (rel ? y : 0); start(nx, ny); cmd = rel ? 'l' : 'L'; break; }
      case 'L': { const nx = num() + (rel ? x : 0), ny = num() + (rel ? y : 0); lineTo(nx, ny); break; }
      case 'H': lineTo(num() + (rel ? x : 0), y); break;
      case 'V': lineTo(x, num() + (rel ? y : 0)); break;
      case 'C': {
        const bx = rel ? x : 0, by = rel ? y : 0;
        const c1 = [num() + bx, num() + by], c2 = [num() + bx, num() + by], e = [num() + bx, num() + by];
        const last = cur!.v.length - 1;
        cur!.o[last] = [c1[0] - x, c1[1] - y];
        cur!.v.push(e); cur!.i.push([c2[0] - e[0], c2[1] - e[1]]); cur!.o.push([0, 0]); x = e[0]; y = e[1];
        break;
      }
      case 'Z': {
        const c = cur!; c.c = true;
        const n = c.v.length - 1;
        if (n > 0 && Math.hypot(c.v[n][0] - c.v[0][0], c.v[n][1] - c.v[0][1]) < 1e-6) { c.i[0] = c.i[n]; c.v.pop(); c.i.pop(); c.o.pop(); }
        x = c.v[0][0]; y = c.v[0][1];
        break;
      }
      default: throw new Error(`path command ${cmd} not supported`);
    }
  }
  return out.map(s => ({ c: s.c, v: s.v.map(p => p.map(f3)), i: s.i.map(p => p.map(f3)), o: s.o.map(p => p.map(f3)) }));
}

// ── APNG: one shared palette (pngquant on a sprite of all frames), each frame stores only what changed ─────────────
async function apng(files: string[], spriteFile: string): Promise<Buffer> {
  const N = files.length;
  await sharp({ create: { width: S, height: S * N, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(files.map((f, i) => ({ input: f, left: 0, top: i * S }))).png().toFile(spriteFile);
  sh('pngquant', ['--force', '--quality', '75-95', '--speed', '1', '--strip', '--ext', '.png', spriteFile]);
  const rgba = await sharp(spriteFile).ensureAlpha().raw().toBuffer();
  rmSync(spriteFile);
  const pal = new Map<number, number>(), colours: number[][] = [];
  const idx = new Uint8Array(S * S * N);
  for (let p = 0; p < S * S * N; p++) {
    const a = rgba[p * 4 + 3], key = a === 0 ? 0 : ((rgba[p * 4] << 24) | (rgba[p * 4 + 1] << 16) | (rgba[p * 4 + 2] << 8) | a) >>> 0;
    let k = pal.get(key);
    if (k === undefined) { k = colours.length; pal.set(key, k); colours.push(a === 0 ? [0, 0, 0, 0] : [rgba[p * 4], rgba[p * 4 + 1], rgba[p * 4 + 2], a]); }
    idx[p] = k;
  }
  if (colours.length > 256) throw new Error(`palette ${colours.length} > 256`);
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]), crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const u32 = (...v: number[]) => { const b = Buffer.alloc(v.length * 4); v.forEach((x, i) => b.writeUInt32BE(x, i * 4)); return b; };
  const out = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', Buffer.concat([u32(S, S), Buffer.from([8, 3, 0, 0, 0])])),
    chunk('acTL', u32(N, 0)),
    chunk('PLTE', Buffer.from(colours.flatMap(c => c.slice(0, 3)))),
    chunk('tRNS', Buffer.from(colours.map(c => c[3])))];
  let seq = 0;
  for (let f = 0; f < N; f++) {
    const at = (i: number, x: number, y: number) => idx[i * S * S + y * S + x];
    let x0 = 0, y0 = 0, x1 = S - 1, y1 = S - 1;
    if (f > 0) {
      x0 = S; y0 = S; x1 = -1; y1 = -1;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (at(f, x, y) !== at(f - 1, x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = y0 = x1 = y1 = 0; }
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, rows: Buffer[] = [];
    for (let y = y0; y <= y1; y++) { const r = Buffer.alloc(w + 1); for (let x = 0; x < w; x++) r[x + 1] = at(f, x0 + x, y); rows.push(r); }
    const z = deflateSync(Buffer.concat(rows), { level: 9 });
    const fc = Buffer.concat([u32(seq++, w, h, x0, y0), Buffer.from([0, 1, 0, FPS, 0, 0])]);   // delay 1/FPS, dispose none, blend source
    out.push(chunk('fcTL', fc));
    out.push(f === 0 ? chunk('IDAT', z) : chunk('fdAT', Buffer.concat([u32(seq++), z])));
  }
  out.push(chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(out);
}

// ── build ───────────────────────────────────────────────────────────────────────────────────────────────────────
const sh = (cmd: string, args: string[]) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const png = (svg: string) => sharp(Buffer.from(svg)).png().toBuffer();
const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
const dirSize = (d: string) => readdirSync(d).reduce((a, f) => a + statSync(join(d, f)).size, 0);

/** Smallest enclosing circle (centre in logo units, radius in px at width w) of the logo's opaque pixels, by grid search. */
async function logoCircle() {
  const W = 800, k = W / VB.w, H = Math.round(VB.h * k);
  const { data, info } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${VB.w} ${VB.h}" ${ROOT_ATTRS}>${rigInner()}</svg>`))
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const pts: number[][] = [];
  for (let yy = 0; yy < info.height; yy += 2) for (let xx = 0; xx < info.width; xx += 2) if (data[(yy * info.width + xx) * 4 + 3] > 8) pts.push([xx, yy]);
  let best = { r: Infinity, x: 0, y: 0 };
  for (let cy = H * 0.35; cy <= H * 0.65; cy += 2) for (let cx = W * 0.35; cx <= W * 0.65; cx += 2) {
    let r = 0; for (const [px, py] of pts) { const d = Math.hypot(px - cx, py - cy); if (d > r) { r = d; if (r > best.r) break; } }
    if (r < best.r) best = { r, x: cx, y: cy };
  }
  return { c: { x: best.x / k, y: best.y / k }, rUnits: (best.r + 1.5) / k };
}

type Card = { c: Cand; sz: { frames: number; webp: number; apng: number; lottie: number } };
/** The comparison page for the owner: each candidate in a mock app screen at 52 pt, at 48/56 pt, and at 3x. */
function indexHtml(cards: Card[]): string {
  const card = ({ c, sz }: Card) => `<section>
  <h2>${c.name}</h2><p>${c.line}</p>
  <div class="row">
    <div class="phone"><div class="bar">MySpeedPuzzling</div><div class="content"><img src="${c.id}/${c.id}.apng" width="52" height="52" alt=""></div></div>
    <div class="sizes"><figure><img src="${c.id}/${c.id}.webp" width="48" height="48" alt=""><figcaption>48 pt</figcaption></figure>
      <figure><img src="${c.id}/${c.id}.webp" width="56" height="56" alt=""><figcaption>56 pt</figcaption></figure>
      <figure><img src="${c.id}/${c.id}.apng" width="192" height="192" alt=""><figcaption>3x asset, 192 px</figcaption></figure>
      <figure><img src="${c.id}/${c.id}-static.png" width="56" height="56" alt=""><figcaption>reduce motion</figcaption></figure></div>
  </div>
  <p class="files">${c.frames} frames · ${FPS} fps · ${(c.frames / FPS).toFixed(1)} s loop ·
    <a href="${c.id}/${c.id}.json">Lottie</a> ${kb(sz.lottie)} · <a href="${c.id}/${c.id}.webp">WebP</a> ${kb(sz.webp)} ·
    <a href="${c.id}/${c.id}.apng">APNG</a> ${kb(sz.apng)} · <a href="${c.id}/frames/">PNG frames</a> ${kb(sz.frames)} ·
    <a href="${c.id}/${c.id}-preview.mp4">preview MP4</a> · <a href="${c.id}/${c.id}-static.png">static PNG</a></p>
</section>`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>SP1 · app loading spinner</title>
<style>body{font:15px/1.45 -apple-system,system-ui,sans-serif;margin:32px auto;max-width:980px;color:#1d2142;padding:0 20px}
h1{font-size:24px;margin:0 0 4px}h2{font-size:18px;margin:0 0 4px}section{border-top:1px solid #e6e7ef;padding:24px 0}
.row{display:flex;gap:40px;align-items:center;flex-wrap:wrap;margin:12px 0}
.phone{width:300px;height:420px;border:1px solid #d9dbe6;border-radius:28px;overflow:hidden;display:flex;flex-direction:column;background:#fff}
.bar{height:56px;background:#f6f6f9;border-bottom:1px solid #e6e7ef;display:flex;align-items:end;padding:0 16px 8px;font-weight:600;font-size:14px}
.content{flex:1;display:flex;align-items:center;justify-content:center;background:#fff}
.sizes{display:flex;gap:28px;align-items:end;flex-wrap:wrap}figure{margin:0;text-align:center}figcaption{font-size:12px;color:#6b6f88;margin-top:6px}
.files{font-size:13px;color:#4a4f6b}a{color:#e0484a}</style></head><body>
<h1>SP1 · loading spinner for the MySpeedPuzzling apps</h1>
<p>Endless loops at constant speed (no easing across the seam), transparent, on the app's white content area. Brand red is the site's <code>$primary</code> #fe696a. A and B use the exact logo file, only the minute hand and trail of A turn. Nothing is AI-made.</p>
${cards.map(card).join('\n')}
</body></html>`;
}

async function main() {
  const only = process.argv[2];
  const circ = await logoCircle();
  const inner = RING.r - RING.w / 2 - 5;                    // 5 px air between the logo and the ring
  B_FIT = { w: VB.w * inner / circ.rUnits, c: circ.c };
  console.log(`B: logo ${B_FIT.w.toFixed(1)} px wide in a ring of r ${RING.r}; enclosing circle centre (${circ.c.x.toFixed(0)}, ${circ.c.y.toFixed(0)})`);

  ASSET_PNGS.under = await png(wrap(logoPlaced(rigInner({ hide: ['hand-minute', 'trails', 'hand-hour'] }), A_W).svg, S));
  ASSET_PNGS.logo = await png(wrap(logoPlaced(rigInner(), B_FIT.w, B_FIT.c).svg, S));
  for (const id of Object.keys(ASSET_PNGS)) {   // shrink the embedded logo PNGs the same way as the frames
    const f = join(OUT, `.asset-${id}.png`); mkdirSync(OUT, { recursive: true }); writeFileSync(f, ASSET_PNGS[id]);
    sh('pngquant', ['--force', '--quality', '80-98', '--speed', '1', '--strip', '--ext', '.png', f]);
    sh('oxipng', ['-o', '4', '--strip', 'all', '-q', f]);
    ASSET_PNGS[id] = readFileSync(f); rmSync(f);
  }

  const report: string[] = [];
  const cards: Card[] = [];
  for (const c of CANDS.filter(c => !only || c.id.startsWith(only))) {
    const dir = join(OUT, c.id), fdir = join(dir, 'frames'), raw = join(dir, '.raw'), big = join(dir, '.preview');
    rmSync(dir, { recursive: true, force: true });
    for (const d of [fdir, raw, big]) mkdirSync(d, { recursive: true });
    const N = c.frames;
    for (let i = 0; i < N; i++) {
      const name = `frame_${String(i).padStart(2, '0')}.png`;
      writeFileSync(join(raw, name), await png(c.svg(i / N, S)));
    }
    // Seam check: one step past the last frame must be frame 0 again.
    const wrapped = await sharp(await png(c.svg(1, S))).raw().toBuffer(), first = await sharp(join(raw, 'frame_00.png')).raw().toBuffer();
    if (!wrapped.equals(first)) throw new Error(`${c.id}: phase 1 ≠ phase 0`);

    // (a) PNG sequence: palette-quantised with alpha, then losslessly recompressed.
    for (const f of readdirSync(raw)) writeFileSync(join(fdir, f), readFileSync(join(raw, f)));
    sh('pngquant', ['--force', '--quality', '75-95', '--speed', '1', '--strip', '--ext', '.png', ...readdirSync(fdir).map(f => join(fdir, f))]);
    sh('oxipng', ['-o', '4', '--strip', 'all', '-q', ...readdirSync(fdir).map(f => join(fdir, f))]);
    // (b) animated WebP (lossless) and APNG (from the quantised frames), both loop forever.
    const ms = String(Math.round(1000 / FPS));
    const webpArgs = ['-loop', '0', '-min_size', '-lossless', '-m', '6'];
    for (const f of readdirSync(raw).sort()) webpArgs.push('-d', ms, join(raw, f));
    sh('img2webp', [...webpArgs, '-o', join(dir, `${c.id}.webp`)]);
    writeFileSync(join(dir, `${c.id}.apng`), await apng(readdirSync(raw).sort().map(f => join(raw, f)), join(dir, '.sprite.png')));
    // (c) Lottie.
    const lottie = JSON.stringify(c.lottie());
    writeFileSync(join(dir, `${c.id}.json`), lottie);
    // (e) static frame for "reduce motion": frame 0 at full quality (A: the untouched logo).
    writeFileSync(join(dir, `${c.id}-static.png`), readFileSync(join(raw, 'frame_00.png')));
    // (d) preview: 5 s on white, 720×720, the spinner rendered natively at 384 px (2x the asset) in the middle.
    for (let i = 0; i < N; i++) {
      const b = await png(c.svg(i / N, 384));
      await sharp({ create: { width: 720, height: 720, channels: 3, background: '#ffffff' } }).composite([{ input: b, left: 168, top: 168 }]).png().toFile(join(big, `p_${String(i).padStart(2, '0')}.png`));
    }
    sh('ffmpeg', ['-y', '-loglevel', 'error', '-stream_loop', String(Math.ceil(5 * FPS / N)), '-framerate', String(FPS), '-i', join(big, 'p_%02d.png'),
      '-t', '5', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-movflags', '+faststart', join(dir, `${c.id}-preview.mp4`)]);
    rmSync(big, { recursive: true });

    const sz = { frames: dirSize(fdir), webp: statSync(join(dir, `${c.id}.webp`)).size, apng: statSync(join(dir, `${c.id}.apng`)).size, lottie: Buffer.byteLength(lottie) };
    report.push(`${c.name}: ${N} frames @ ${FPS} fps = ${(N / FPS).toFixed(2)} s · frames ${kb(sz.frames)} · webp ${kb(sz.webp)} · apng ${kb(sz.apng)} · lottie ${kb(sz.lottie)}`);
    writeFileSync(join(dir, 'sizes.json'), JSON.stringify({ frames: N, fps: FPS, seconds: N / FPS, bytes: sz }, null, 2));
    if (!process.env.KEEP_RAW) rmSync(raw, { recursive: true });
    cards.push({ c, sz });
  }
  console.log(report.join('\n'));
  if (!only) writeFileSync(join(OUT, 'index.html'), indexHtml(cards));
}

await main();
