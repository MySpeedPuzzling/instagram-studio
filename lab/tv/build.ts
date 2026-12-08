// Footage Reel builder (lab TV1): cuts real video (screen recordings of a broadcast, phone clips, photos) into a
// 1080×1920 Reel with text cards, subtitles and sound effects, from an edit list (EDL) kept in gitignored content/
// because it holds names and transcripts.
//
//   node lab/tv/build.ts content/labs/TV1/edl.json [--texts-only] [--frames 1,5,12]
//
// EDL: { name, out, tag?, sources: {key: path}, segments: [seg…], texts: [txt…], sfx: [{ file, seg, at, gain }] }
// seg:   { id, tag?: bool, v: [piece…], a: { src, in, len?, gain? } | null }   (len: seconds of source audio, then silence)
// piece: { src, in, d, layout: 'panel' | 'full' | 'vs', crop: {x,y,w,h}, crop2?: {x,y,w,h} (vs: bottom half),
//          zoom?: [from, to], punch?: [atSec, scale], speed?: n, hold?: sec (freeze the last frame), blur?: bool,
//          whipIn?: bool, whipOut?: bool }
//   panel: the crop fills a 1080-wide panel at PANEL_Y over a blurred, darkened copy (broadcast footage).
//   full:  the crop (9:16) fills the frame (our own backstage footage and photos).
//   vs:    two crops of the same moment stacked (top = crop, bottom = crop2) on navy, for a head-to-head.
// texts: { style: title|note|sub|tag|end|name|label|vs, text, seg?, a, b, y?, x? (centre x; name/label/vs) }
//        a/b in seconds, relative to the segment start when `seg` is given, else to the Reel start.
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { chromium } from 'playwright';

const W = 1080, H = 1920, FPS = 30, VS_TOP = 320, VS_H = 560, VS_GAP = 100;
const ROOT = resolve(dirname(new URL(import.meta.url).pathname), '../..');
const args = process.argv.slice(2);
const edl = JSON.parse(readFileSync(resolve(args[0]), 'utf8'));
const OUT = resolve(ROOT, edl.out);
const PANEL_Y: number = edl.panelY ?? 400;   // top of the photo panel (Stories put it higher)
const TMP = join(OUT, 'tmp');
mkdirSync(TMP, { recursive: true });

type Crop = { x: number; y: number; w: number; h: number };
type Piece = { src: string; in: number; d: number; layout: 'panel' | 'full' | 'vs'; crop: Crop; crop2?: Crop; zoom?: [number, number];
  punch?: [number, number]; pan?: { from: [number, number, number]; to: [number, number, number] }; speed?: number; hold?: number; blur?: boolean; whipIn?: boolean; whipOut?: boolean };
type Seg = { id: string; v: Piece[]; a: { src: string; in: number; len?: number; gain?: number } | null; tag?: boolean };
const segs: Seg[] = edl.segments;
const src = (k: string) => { if (k === 'navy') return 'navy'; const p = edl.sources[k]; if (!p) throw new Error(`unknown source ${k}`); return p.replace(/^~/, process.env.HOME!); };
const isImg = (k: string) => k !== 'navy' && /\.(jpe?g|png)$/i.test(src(k));
const ff = (a: string[]) => execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pdur = (p: Piece) => p.d + (p.hold ?? 0);
const sdur = (s: Seg) => s.v.reduce((a, p) => a + pdur(p), 0);

// ---- video pieces ----
function pieceFilter(p: Piece): string {
  const frames = Math.round(p.d * FPS);
  const z = p.zoom ?? [1, 1];
  // zoom per frame: slow drift (Ken Burns) × optional punch-in that snaps in over 2 frames at punch[0]
  const pz = p.punch ? `*(1+(${p.punch[1]}-1)*clip((n-${Math.round(p.punch[0] * FPS)})/2\\,0\\,1))` : '';
  const zexpr = `((${z[0]}+(${z[1]}-${z[0]})*n/${Math.max(frames - 1, 1)})${pz})`;
  const speed = p.speed ?? 1;
  const head = (isImg(p.src) ? `loop=loop=-1:size=1:start=0,fps=${FPS},trim=duration=${p.d},setpts=PTS-STARTPTS,`
    : `setpts=(PTS-STARTPTS)/${speed},fps=${FPS},trim=duration=${p.d},setpts=PTS-STARTPTS,`);
  const zoomed = (w: number, h: number) => `scale=${w * 2}:${h * 2}:flags=lanczos,crop=w=${w * 2}/${zexpr}:h=${h * 2}/${zexpr}:x=(in_w-out_w)/2:y=(in_h-out_h)/2,scale=${w}:${h}:flags=lanczos`;
  const c = (k: Crop) => `crop=${k.w}:${k.h}:${k.x}:${k.y}`;
  let body: string;
  if (p.src === 'navy') {
    body = `format=yuv420p`;
  } else if (p.layout === 'full' && p.pan) {
    // moving viewport ("Ken Burns" with a pan): a 9:16 window [x, y, w] in source pixels glides from pan.from to
    // pan.to with an ease-in-out; rendered at 2x and scaled down so the motion stays smooth
    const [x0, y0, w0] = p.pan.from, [x1, y1, w1] = p.pan.to;
    const e = `(0.5-0.5*cos(PI*min(t/${p.d},1)))`;
    const wt = `(${w0}+(${w1 - w0})*${e})`, k = `(${2 * W}/${wt})`;
    body = `${head}scale=w='floor(iw*${k}/2)*2':h='floor(ih*${k}/2)*2':eval=frame:flags=bicubic,`
      + `crop=${2 * W}:${2 * H}:x='(${x0}+(${x1 - x0})*${e})*${k}':y='(${y0}+(${y1 - y0})*${e})*${k}',scale=${W}:${H}:flags=lanczos`;
  } else if (p.layout === 'full') {
    body = `${head}${c(p.crop)},${zoomed(W, H)}${p.blur ? ',boxblur=30:3,eq=brightness=-0.25' : ''}`;
  } else if (p.layout === 'vs') {
    const k2 = p.crop2!;
    body = `${head}split[s1][s2];[s1]${c(p.crop)},scale=${W}:${VS_H}:flags=lanczos,unsharp=5:5:0.3[top];[s2]${c(k2)},scale=${W}:${VS_H}:flags=lanczos,unsharp=5:5:0.3[bot];`
      + `color=c=0x222a38:s=${W}x${H}:r=${FPS}:d=${p.d}[nv];[nv][top]overlay=0:${VS_TOP}[o1];[o1][bot]overlay=0:${VS_TOP + VS_H + VS_GAP}:shortest=1`;
  } else {
    const ph = Math.round(W * p.crop.h / p.crop.w / 2) * 2;
    body = `${head}${c(p.crop)},split[c1][c2];[c1]${zoomed(W, ph)},unsharp=5:5:0.35[pn];`
      + `[c2]scale=${Math.round(H * p.crop.w / p.crop.h / 2) * 2}:${H},crop=${W}:${H},boxblur=40:3,eq=brightness=-0.3:saturation=1.05[bg];`
      + `[bg][pn]overlay=0:${PANEL_Y}`;
  }
  const tail: string[] = ['setsar=1', 'format=yuv420p'];
  if (p.hold) tail.push(`tpad=stop_mode=clone:stop_duration=${p.hold}`);
  const D = pdur(p);
  // whip: a 3-frame horizontal smear on the cut side (paired with a whoosh in the SFX list)
  if (p.whipIn) tail.push(`avgblur=sizeX=48:sizeY=1:enable='lt(t,0.07)'`, `avgblur=sizeX=16:sizeY=1:enable='between(t,0.07,0.11)'`);
  if (p.whipOut) tail.push(`avgblur=sizeX=16:sizeY=1:enable='between(t,${r3(D - 0.11)},${r3(D - 0.07)})'`, `avgblur=sizeX=48:sizeY=1:enable='gt(t,${r3(D - 0.07)})'`);
  return `[0:v]${body},${tail.join(',')}[v]`;
}
function renderPiece(p: Piece, file: string) {
  const speed = p.speed ?? 1;
  const input = p.src === 'navy' ? ['-f', 'lavfi', '-i', `color=c=0x222a38:s=${W}x${H}:r=${FPS}:d=${p.d}`]
    : isImg(p.src) ? ['-i', src(p.src)] : ['-ss', String(p.in), '-t', String(p.d * speed + 0.3), '-i', src(p.src)];
  ff([...input, '-filter_complex', pieceFilter(p), '-map', '[v]', '-t', String(pdur(p)), '-r', String(FPS),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-pix_fmt', 'yuv420p', '-an', file]);
}

// ---- texts (PNG cards rendered with the house font) ----
type Txt = { style: 'title' | 'note' | 'sub' | 'tag' | 'end' | 'name' | 'team' | 'label' | 'vs'; text: string; seg?: string; a: number; b: number; y?: number; x?: number };
const SUBSTYLE = args.includes('--sub-style') ? args[args.indexOf('--sub-style') + 1] : (edl.subStyle ?? 'card');
const CSS = `
@font-face { font-family: Rubik; src: url('data:font/ttf;base64,${readFileSync(`${ROOT}/assets/fonts/rubik/Rubik[wght].ttf`).toString('base64')}'); font-weight: 300 900; }
html, body { margin: 0; background: transparent; }
body { width: ${W}px; font-family: Rubik, sans-serif; }
.wrap { width: ${W}px; display: flex; justify-content: center; padding: 18px 0; }
.card { box-sizing: border-box; max-width: 900px; text-align: center; border-radius: 22px; }
em { font-style: normal; }
.title .card { background: rgba(29,36,51,.88); color: #fff; font-weight: 800; font-size: 70px; line-height: 1.12; padding: 26px 40px 30px; letter-spacing: -0.5px; }
.title em, .end em { color: #ffb0ab; }
.title .small { display: block; font-size: 52px; font-weight: 700; margin: 4px 0; }
.note .card { background: #ec726f; color: #1d2433; font-weight: 750; font-size: 50px; line-height: 1.15; padding: 16px 30px 20px; }
.note em { color: #fff; }
.sub .card { background: rgba(14,18,27,.82); color: #fff; font-weight: 650; font-size: 56px; line-height: 1.2; padding: 14px 28px 18px; max-width: 900px; }
.sub em { color: #ffb0ab; }
.s-stroke .sub .card { background: none; padding: 6px 20px 10px; max-width: 1000px; font-weight: 800; font-size: 72px; line-height: 1.08; letter-spacing: -0.5px;
  -webkit-text-stroke: 12px #10141c; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,.55); }
.s-stroke .sub em { color: #ff9f9a; }
.s-box .sub .card { background: none; padding: 0; font-weight: 700; font-size: 60px; line-height: 1.42; }
.s-box .sub .card span.ln { background: #fff; color: #1d2433; padding: 4px 18px 8px; border-radius: 12px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.s-box .sub em { color: #d8504c; }
.tag .card { background: rgba(14,18,27,.66); color: #fff; font-weight: 600; font-size: 28px; padding: 9px 18px 11px; border-radius: 999px; display: flex; align-items: center; gap: 12px; }
.tag .dot { width: 14px; height: 14px; border-radius: 50%; background: #ec726f; display: inline-block; }
.tag .wrap { justify-content: flex-start; padding-left: 28px; }
.end .card { background: rgba(29,36,51,.92); color: #fff; font-weight: 800; font-size: 72px; line-height: 1.12; padding: 38px 44px 42px; }
.end .small { display: block; font-weight: 600; font-size: 50px; color: #dfe3ea; margin-top: 20px; }
.end .site { display: block; font-weight: 700; font-size: 44px; color: #ffb0ab; margin-top: 14px; }
.end img { display: block; margin: 0 auto 26px; height: 150px; }
.name .card, .team .card, .label .card, .vs .card { display: inline-block; }
.team .card { background: #222a38; color: #ffb0ab; font-weight: 800; font-size: 52px; padding: 10px 28px 14px; border-radius: 16px; border: 4px solid #ec726f; }
.name .card { background: #ec726f; color: #1d2433; font-weight: 800; font-size: 58px; padding: 10px 26px 14px; border-radius: 16px; }
.label .card { background: rgba(14,18,27,.78); color: #fff; font-weight: 750; font-size: 36px; padding: 8px 20px 12px; border-radius: 14px; letter-spacing: 1px; }
.label em { color: #ffb0ab; }
.vs .card { background: #ec726f; color: #fff; font-weight: 900; font-size: 64px; width: 128px; height: 128px; line-height: 124px; border-radius: 50%; padding: 0; border: 6px solid #222a38; }
${edl.css ?? ''}
`;  // edl.css: per-video overrides (e.g. bigger Story text)
async function renderTexts(texts: Txt[]) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: 400 }, deviceScaleFactor: 1 });
  const logo = `data:image/svg+xml;base64,${readFileSync(join(ROOT, 'assets/brand/speedpuzzling-logo.svg')).toString('base64')}`;
  const out: { file: string; w: number; h: number }[] = [];
  for (const [i, t] of texts.entries()) {
    const body = t.style === 'tag' ? `<span class="dot"></span>${t.text}` : t.text.replace(/\n/g, '<br>').replace(/\{logo\}/g, `<img src="${logo}">`);
    const html = SUBSTYLE === 'box' && t.style === 'sub' ? `<span class="ln">${body}</span>` : body;
    await page.setContent(`<style>${CSS}</style><div class="s-${SUBSTYLE}"><div class="${t.style}"><div class="wrap"><div class="card">${html}</div></div></div></div>`);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(im => im.decode().catch(() => {}))); });
    const placed = ['name', 'team', 'label', 'vs'].includes(t.style);
    const el = await page.$(placed ? '.card' : '.wrap');
    const f = join(TMP, `txt-${String(i).padStart(3, '0')}.png`);
    await el!.screenshot({ path: f, omitBackground: true });
    const box = (await el!.boundingBox())!;
    out.push({ file: f, w: Math.round(box.width), h: Math.round(box.height) });
  }
  await browser.close();
  return out;
}
const DEFAULT_Y: Record<Txt['style'], number> = { title: 760, note: 310, sub: 1330, tag: PANEL_Y + 14, end: 820, name: 1120, team: 1240, label: 0, vs: VS_TOP + VS_H + VS_GAP / 2 };

// ---- main ----
const starts: Record<string, number> = {};
let t = 0;
for (const s of segs) { starts[s.id] = r3(t); t += sdur(s); }
const total = r3(t);
console.log(`segments ${segs.length}, total ${total.toFixed(2)} s`);
const at = (seg: string | undefined, x: number) => r3((seg ? starts[seg] : 0) + x);

if (!args.includes('--texts-only')) {
  const list: string[] = [];
  for (const s of segs) for (const [j, p] of s.v.entries()) {
    const f = join(TMP, `v-${s.id}-${j}.mp4`);
    const key = JSON.stringify(p) + pieceFilter(p);
    if (!existsSync(f) || !existsSync(f + '.key') || readFileSync(f + '.key', 'utf8') !== key) { console.log(`render ${s.id}/${j}`); renderPiece(p, f); writeFileSync(f + '.key', key); }
    list.push(`file '${f}'`);
  }
  writeFileSync(join(TMP, 'list.txt'), list.join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', join(TMP, 'list.txt'), '-c', 'copy', join(TMP, 'video.mp4')]);
}

// dialogue (each segment's audio cut or silence, 30–40 ms edge fades) + sound effects → one track
{
  const ins: string[] = [], parts: string[] = [];
  segs.forEach((s, i) => {
    const d = r3(sdur(s)), len = r3(Math.min(d, s.a?.len ?? d));
    if (s.a) ins.push('-ss', String(s.a.in), '-t', String(len), '-i', src(s.a.src));
    else ins.push('-f', 'lavfi', '-t', String(d), '-i', 'anullsrc=r=48000:cl=stereo');
    const g = s.a?.gain ?? 1;
    parts.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${len},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=0.03,afade=t=out:st=${Math.max(len - 0.04, 0)}:d=0.04,apad,atrim=0:${d}[a${i}]`);
  });
  let fc = parts.join(';') + ';' + segs.map((_, i) => `[a${i}]`).join('') + `concat=n=${segs.length}:v=0:a=1[dl]`;
  const sfx: { file: string; seg?: string; at: number; gain?: number }[] = edl.sfx ?? [];
  sfx.forEach((x, j) => {
    ins.push('-i', resolve(ROOT, x.file));
    const ms = Math.max(0, Math.round(at(x.seg, x.at) * 1000));
    fc += `;[${segs.length + j}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${x.gain ?? 0.5},adelay=${ms}|${ms}[x${j}]`;
  });
  fc += sfx.length ? `;[dl]${sfx.map((_, j) => `[x${j}]`).join('')}amix=inputs=${sfx.length + 1}:normalize=0:duration=first[a]` : ';[dl]anull[a]';
  ff([...ins, '-filter_complex', fc, '-map', '[a]', '-c:a', 'pcm_s16le', join(TMP, 'dialogue.wav')]);
}

// texts: every PNG is decoded once and looped from t=0 (no late-starting streams: avoids filter-graph stalls)
const texts: Txt[] = [...edl.texts];
if (edl.tag) {
  let runStart: number | null = null;
  segs.forEach((s, i) => {
    if (s.tag && runStart === null) runStart = starts[s.id];
    if (s.tag && !segs[i + 1]?.tag) { texts.push({ style: 'tag', text: edl.tag, a: runStart!, b: r3(starts[s.id] + sdur(s)) }); runStart = null; }
  });
}
const pngs = await renderTexts(texts);
const name = edl.name ?? 'reel';
const outFile = join(OUT, `${name}.mp4`);
// overlay pass in chunks (one per segment, only the texts that touch it): low memory, runs in parallel
const chunkFilter = (c0: number, c1: number) => {
  const ins: string[] = [], chain: string[] = [];
  let last = '[0:v]', k = 0;
  texts.forEach((tx, i) => {
    const A = at(tx.seg, tx.a), B = at(tx.seg, tx.b);
    if (B <= c0 || A >= c1) return;
    const a = r3(Math.max(A, c0) - c0), b = r3(Math.min(B, c1) - c0), len = r3(c1 - c0);
    if (b - a < 0.05) return; // a sliver of a text that belongs to the next/previous chunk
    const fd = tx.style === 'sub' ? 0.06 : tx.style === 'name' || tx.style === 'vs' ? 0.1 : 0.16;
    const { w, h } = pngs[i];
    const y = Math.round((tx.y ?? DEFAULT_Y[tx.style]) - (tx.style === 'tag' || tx.style === 'label' ? 0 : h / 2));
    const x = tx.x !== undefined ? Math.round(tx.x - w / 2) : 0;
    k++;
    const fin = A > c0 + 0.001 && A > 0 ? `fade=t=in:st=${a}:d=${fd}:alpha=1,` : '';
    const fout = B < c1 - 0.001 ? `fade=t=out:st=${Math.max(0, r3(b - fd))}:d=${fd}:alpha=1` : 'null';
    // in-graph source: decoded once, cloned per frame; no extra demuxer inputs to queue up (memory-safe, no stalls)
    chain.push(`movie=${pngs[i].file},format=rgba,loop=loop=-1:size=1:start=0,setpts=N/${FPS}/TB,trim=duration=${len},${fin}${fout}[t${k}]`);
    chain.push(`${last}[t${k}]overlay=${x}:${y}:enable='between(t,${a},${b})'[o${k}]`);
    last = `[o${k}]`;
  });
  return { ins, fc: chain.length ? chain.join(';') : '[0:v]null[o0]', last: chain.length ? last : '[o0]' };
};
const ffAsync = (a: string[]) => new Promise<void>((res, rej) => {
  const p = spawn('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
  p.on('exit', c => c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}`)));
});
if (args.includes('--frames')) {
  const times = args[args.indexOf('--frames') + 1].split(',').map(Number);
  for (const s of times) {
    const seg = [...segs].reverse().find(g => starts[g.id] <= s)!;
    const c0 = starts[seg.id], c1 = r3(c0 + sdur(seg)), { ins, fc, last } = chunkFilter(c0, c1);
    ff(['-ss', String(c0), '-t', String(r3(c1 - c0)), '-i', join(TMP, 'video.mp4'), ...ins, '-filter_complex', fc, '-map', last, '-ss', String(r3(s - c0)), '-frames:v', '1', '-q:v', '3', join(OUT, `frame-${s}.jpg`)]);
  }
} else {
  const parts: string[] = [];
  const jobs = segs.map((seg, i) => async () => {
    const c0 = starts[seg.id], c1 = r3(c0 + sdur(seg)), { ins, fc, last } = chunkFilter(c0, c1);
    const f = join(TMP, `chunk-${String(i).padStart(2, '0')}.mp4`);
    parts[i] = f;
    const frames = Math.round((c1 - c0) * FPS);
    await ffAsync(['-ss', String(c0), '-i', join(TMP, 'video.mp4'), ...ins, '-filter_complex', fc, '-map', last, '-frames:v', String(frames),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-an', f]);
  });
  for (const j of jobs) await j(); // sequential: one ffmpeg at a time
  writeFileSync(join(TMP, 'chunks.txt'), parts.map(f => `file '${f}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', join(TMP, 'chunks.txt'), '-i', join(TMP, edl.mix ? 'mix.wav' : 'dialogue.wav'), '-map', '0:v', '-map', '1:a',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', String(total), outFile]);
  console.log(outFile);
}
writeFileSync(join(OUT, `${name}.timeline.json`), JSON.stringify({ total, starts, texts: texts.map(tx => ({ style: tx.style, text: tx.text, at: at(tx.seg, tx.a), to: at(tx.seg, tx.b) })) }, null, 1));
