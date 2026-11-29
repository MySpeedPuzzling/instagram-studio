// PC1 lab: covers for the Piece Cruncher clubs carousel (owner 2026-11-29: "make it graphically more interesting",
// picked the code summit and asked for more options incl. ComfyUI). S = the staircase as drafted, C1 = summit pyramid of
// real pieces with pills, C2 = summit with an altitude scale, A-* = paper-cut mountain stills (Z-Image Turbo, see
// content/labs/PC1/plates.json, made by content/labs/PC1/ai.ts) with code altitude markers.
//
//   node lab/piece-clubs/run.ts            # cached facts
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { HOUSE, HOUSE_CSS, activateVariant } from '../../src/design/house.ts';
import { escapeHtml as h, page } from '../../src/design/page.ts';
import { buildClubSpec, clubSlides, type ClubLook, type MountainPlate } from '../../src/posts/piece-clubs.ts';
import { metered } from '../../src/render/meter.ts';
import { createRenderer } from '../../src/render/render.ts';
import { ROOT } from '../../src/render/server.ts';
import { LAB_NAV_CSS, labNav } from '../../src/review/nav.ts';

const LAB = 'PC1';
const DIR = join(ROOT, 'content/labs', LAB);
const rel = (p: string) => '/' + p.slice(ROOT.length + 1);
type Out = { key: string; label: string; html: string; story?: boolean };

const { spec } = buildClubSpec({ fresh: process.argv.includes('--fresh') });
const platesFile = join(DIR, 'plates.json');
const plates: Array<MountainPlate & { key: string; label: string }> = existsSync(platesFile) ? JSON.parse(readFileSync(platesFile, 'utf8')) : [];
activateVariant(HOUSE);
const one = (key: string, label: string, look: ClubLook, which = 0): Out => ({ key, label, html: clubSlides(HOUSE, spec, look)[which] });
const groups: Array<{ id: string; title: string; note: string; slides: Out[] }> = [
  { id: 'C', title: 'C · Summit in code (generator pieces)', note: 'The clubs as a mountain: 10k at the base, the 2M summit with a flag. Band colours run from dusk grey through indigo and sky to coral.', slides: [
    one('C1', 'summit, pills on the bands', { cover: 'summit' }), one('C2', 'summit, altitude scale on the left', { cover: 'summit-scale' }), one('S', 'staircase (current draft)', { cover: 'stairs' })] },
  ...(plates.some(p => p.key === 'A5') ? [{ id: 'L', title: 'L · Clearer numbers on A5', note: 'Owner: "1 · 2M" is not clear. Same art, four wordings for the markers.', slides: (['past', 'header', 'club', 'short', 'plain'] as const).map((m, i) => one(`L${i + 1}`, m === 'plain' ? '"2M+ · 1 puzzler" (owner: no "club")' : m === 'past' ? '"1 puzzler past 2 000 000"' : m === 'header' ? 'heading + "2 000 000+ · 1"' : m === 'club' ? '"2M club · 1 puzzler"' : '"1 · 2M" (as before)', { cover: 'summit-ai', plate: plates.find(p => p.key === 'A5')!, markers: m })) }] : []),
  ...(plates.some(p => p.key.startsWith('H')) ? [{ id: 'H', title: 'H · A5 look, bigger summit climber holding the flag (L5 wording)', note: 'Owner: A5 art with the top climber from A3, bigger and with the flag in the hand.', slides: plates.filter(p => p.key.startsWith('H')).map(p => one(p.key, p.label, { cover: 'summit-ai', plate: p, markers: 'plain' })) }] : []),
  ...(plates.length ? [{ id: 'A', title: 'A · Paper-cut mountain (Z-Image Turbo) + code altitude markers', note: 'AI still for the scene, numbers stay code. Markers are spaced evenly from the foot to the peak.', slides: plates.filter(p => p.key.startsWith('A')).map(p => one(p.key, p.label, { cover: 'summit-ai', plate: p, markers: 'short' })) }] : []),
];
activateVariant(undefined);

const renderer = await createRenderer(DIR);
const out = new Map<string, { jpg: string; preview: string; errors: string[] }>();
const all = groups.flatMap(g => g.slides);
try {
  await metered(join(DIR, 'runs.jsonl'), { lab: LAB, run_id: `${LAB}-${Date.now()}`, posts: 1, slides: all.length, engine: 'playwright/chromium' }, async () => {
    for (const s of all) {
      const r = await renderer.render({ id: s.key, html: page(s.html, { css: HOUSE_CSS, title: `${LAB} ${s.key}` }) });
      out.set(s.key, { jpg: rel(r.jpg), preview: rel(r.preview), errors: r.qa.errors });
      for (const e of r.qa.errors) console.log(`  ERROR ${s.key}: ${e}`);
    }
  });
} finally { await renderer.close(); }

writeFileSync(join(DIR, 'index.html'), `<!doctype html><html><head><meta charset="utf-8"><title>${LAB} Piece Cruncher covers</title>
<style>body{font:15px/1.45 system-ui,sans-serif;margin:0;background:#f4f5f7;color:#1d2433}header{position:sticky;top:0;z-index:2;background:#fff;padding:10px 24px;border-bottom:1px solid #e3e6eb;display:flex;flex-wrap:wrap;gap:14px;align-items:center}${LAB_NAV_CSS}
main{padding:24px;max-width:1700px}h2{margin:34px 0 4px}.row{display:flex;gap:16px;overflow-x:auto;padding-bottom:10px}.tile{flex:none;width:300px;background:#fff;border-radius:10px;padding:10px}.tile img{width:100%;border-radius:6px;display:block}
.code{margin:8px 0 4px;font-size:14px}.rate button{margin-right:4px;padding:3px 8px;border:1px solid #c9ced8;background:#fff;border-radius:6px;cursor:pointer}.rate button.on{background:#1d2433;color:#fff}.rate textarea{width:100%;margin-top:6px;box-sizing:border-box}.saved{color:#2a7;font-size:12px}</style></head><body>
<header>${labNav(LAB)}<h1 style="font-size:20px;margin:0">${LAB} · Piece Cruncher clubs: covers</h1></header>
<main><p>Cover options for the Piece Cruncher clubs carousel (data ${h(spec.asOf)}). Rate each one; codes like "C1" work in the chat too. The pick then carries through the other slides.</p>
${groups.map(g => `<h2>${h(g.title)}</h2><p>${h(g.note)}</p><div class="row">${g.slides.map(s => { const o = out.get(s.key)!; return `<div class="tile"${s.story ? ' style="width:260px"' : ''}><a href="${o.jpg}" target="_blank"><img src="${o.preview}" alt="${s.key}"></a>
<p class="code"><b>${s.key}</b> ${h(s.label)}${o.errors.length ? ` <span style="color:#c33">${o.errors.length} QA errors</span>` : ''}</p>
<div class="rate" data-target="${s.key}"><button data-r="works">Works</button><button data-r="unsure">Unsure</button><button data-r="no-go">No-go</button><textarea rows="2" placeholder="Why? (optional)"></textarea><span class="saved"></span></div></div>`; }).join('')}</div>`).join('')}
</main>
<script>
async function save(box){const on=box.querySelector('button.on');const body={lab:'${LAB}',kind:'slide',target:box.dataset.target,rating:on?on.dataset.r:null,note:box.querySelector('textarea').value.trim()};
const r=await fetch('/api/feedback'+location.search,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const s=box.querySelector('.saved');s.textContent=r.ok?'saved':'not saved';setTimeout(()=>s.textContent='',1500);}
document.querySelectorAll('.rate').forEach(box=>{box.querySelectorAll('button').forEach(b=>b.onclick=()=>{const was=b.classList.contains('on');box.querySelectorAll('button').forEach(x=>x.classList.remove('on'));if(!was)b.classList.add('on');save(box);});box.querySelector('textarea').addEventListener('change',()=>save(box));});
fetch('/api/feedback'+(location.search?location.search+'&':'?')+'lab=${LAB}').then(r=>r.ok?r.json():[]).then(rows=>{const l={};rows.forEach(r=>{if(r.target)l[r.target]=r;});document.querySelectorAll('.rate').forEach(box=>{const r=l[box.dataset.target];if(!r)return;if(r.rating)box.querySelector('button[data-r="'+r.rating+'"]')?.classList.add('on');box.querySelector('textarea').value=r.note||'';});});
</script></body></html>`);
console.log(`${LAB}: ${all.length} slides, ${[...out.values()].reduce((s, o) => s + o.errors.length, 0)} QA errors → node tools/review.ts → /content/labs/${LAB}/`);

