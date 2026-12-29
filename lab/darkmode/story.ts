// The Story for the dark mode Reel (owner, 29 Dec 2026: "static picture, screen cut in half like a bolt, one light, the
// other dark, 'Dark mode is here' and a sticker"). One picture in two lights, cut by a lightning bolt; the owner adds the
// link sticker by hand in the free band under the phone. Also writes a guide image with the sticker's place.
//   node lab/darkmode/story.ts
import { join } from 'node:path';
import { HOUSE, HOUSE_CSS, STICKER_STORY_SAFE, activateVariant, frameLogo } from '../../src/design/house.ts';
import { page } from '../../src/design/page.ts';
import { createRenderer } from '../../src/render/render.ts';
import { DIR, darkModeSpec } from './spec.ts';

const s = darkModeSpec();
const P = { w: 452, y: 668, h: 890 }, STICKER = { x: 300, y: 1584, w: 480, h: 116 };
// the bolt: down, a jag back up to the right, down again; everything right of it is dark
const BOLT = [[596, -20], [392, 1105], [700, 1010], [486, 1940]];
const pts = (a: number[][]) => a.map(p => p.join(' ')).join(' L');

// both layers carry the same words, the bolt shows one of them: the check reads the light one
const qa = (on: boolean) => on ? 'data-qa-bg="#df6d67"' : 'data-qa-ignore';
const layer = (on: boolean) => {
  const k = on ? 'light' : 'dark', wall = on ? s.wall.on : s.wall.off;
  return `<div class="ly ${k}" ${on ? '' : `style="clip-path: polygon(${[...BOLT, [1100, 1940], [1100, -20]].map(p => `${p[0]}px ${p[1]}px`).join(', ')})"`}>
    <img class="wall" src="${wall}" alt="">${on ? '<i class="glow"></i>' : ''}
    <p class="hl" ${qa(on)} style="top:366px">Dark mode</p><p class="hl b" ${qa(on)} style="top:490px">is here.</p>
    <div class="ph" data-qa-ignore><div class="sc"><b></b><img src="${s.screens.puzzle[k]}" alt=""></div><i></i></div></div>`;
};
const body = (guide: boolean) => `<div class="st">${layer(true)}${layer(false)}
  <svg class="bolt" data-qa-ignore width="1080" height="1920" viewBox="0 0 1080 1920"><path d="M${pts(BOLT)}" fill="none" stroke="#fff1c9" stroke-width="9" stroke-linejoin="miter" stroke-miterlimit="8"/></svg>
  <div class="logo" data-qa-ignore>${frameLogo(120)}</div>
  ${guide ? `<div data-qa-ignore style="position:absolute; left:${STICKER.x}px; top:${STICKER.y}px; width:${STICKER.w}px; height:${STICKER.h}px; border-radius:26px; background:#fff; color:#1a73e8; font:700 50px/116px Rubik, sans-serif; text-align:center">🔗 Find out more</div>` : ''}</div>`;
const css = HOUSE_CSS + `
.st { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: Rubik, sans-serif; }
.ly, .wall, .bolt { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
.glow { position: absolute; left: ${s.bulb.x - 900}px; top: ${s.bulb.y - 900}px; width: 1800px; height: 1800px; mix-blend-mode: screen;
  background: radial-gradient(circle, rgba(255,240,205,.5) 0, rgba(255,226,170,.5) 9%, rgba(255,205,160,.26) 18%, rgba(255,190,160,.06) 32%, transparent 50%); }
.hl { position: absolute; left: 40px; width: 1000px; margin: 0; text-align: center; font-size: 132px; line-height: 1; font-weight: 700; letter-spacing: -.025em; white-space: nowrap; }
.light .hl { color: #1d2433; } .light .hl.b { color: #fff; text-shadow: 0 2px 12px rgba(110,25,30,.28); }
.dark .hl { color: #fff; } .dark .hl.b { color: #ec726f; }
.ph { position: absolute; left: ${540 - P.w / 2}px; top: ${P.y}px; width: ${P.w}px; height: ${P.h}px; border-radius: 64px; background: #10141d; box-shadow: 0 0 0 3px #5d6880, 0 36px 70px rgba(20,10,30,.42); }
.sc { position: absolute; inset: 12px; border-radius: 52px; overflow: hidden; }
.sc b { position: absolute; left: 0; right: 0; top: 0; height: 56px; } .light .sc, .light .sc b { background: #f5f8fb; } .dark .sc, .dark .sc b { background: #0f1526; }
.sc img { position: absolute; left: 0; top: 54px; width: 100%; }
.ph > i { position: absolute; left: 50%; top: 25px; width: 112px; height: 30px; margin-left: -56px; border-radius: 15px; background: #05070c; }
.logo { position: absolute; left: 96px; top: 214px; } .logo img { margin: 0 !important; }`;

activateVariant(HOUSE);
const r = await createRenderer(join(DIR, 'story'));
for (const g of [false, true]) {
  const res = await r.render({ id: g ? 'story-guide' : 'story-1', html: page(body(g), { frame: 'story', css, title: 'Dark mode Story' }), frame: 'story', safe: STICKER_STORY_SAFE });
  console.log(res.jpg, JSON.stringify(res.qa).slice(0, 700));
}
await r.close();
process.exit(0);
