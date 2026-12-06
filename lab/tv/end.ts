// End card for the TV visit Reel (lab TV1): the name reveal. Callback to the hook ("not even mentioning our name"):
// the name appears under a censor bar, the logo ticks in (L1-3), the bar is ripped away, the name lands, then the
// tagline and the address. 5 s on navy, hard cut at the end. Rendered with the house motion pipeline; the EDL uses
// the MP4 as a 'full' piece.
//
//   node lab/tv/end.ts [out-base]     (default content/labs/TV1/out/end-reveal)
import { composition } from '../../src/motion/kit.ts';
import { LOGO_CSS, logoTick } from '../../src/motion/logo.ts';
import { renderMotion } from '../../src/motion/render.ts';

const DURATION = 5.0;
const logo = logoTick({ at: 0.35, cx: 540, cy: 840, width: 330 });

const css = `
${LOGO_CSS}
#tv-end { position: absolute; inset: 0; background: radial-gradient(120% 80% at 50% 42%, #2d3750 0%, #222a38 55%, #1a2030 100%); font-family: Rubik, sans-serif; }
#tv-end .t { position: absolute; left: 0; right: 0; text-align: center; color: #fff; }
#tv-here { top: 420px; font-size: 74px; font-weight: 800; letter-spacing: -0.5px; }
#tv-namebox { position: absolute; left: 50%; top: 1090px; transform: translateX(-50%); }
#tv-name { font-size: 92px; font-weight: 850; letter-spacing: -1.5px; color: #fff; white-space: nowrap; }
#tv-name em { font-style: normal; color: #ffb0ab; }
#tv-bar { position: absolute; left: -28px; right: -28px; top: 6px; bottom: 2px; background: #0c0f16; border-radius: 14px;
  display: flex; align-items: center; justify-content: center; color: #ec726f; font-size: 40px; font-weight: 800; letter-spacing: 10px; }
#tv-bar::after { content: 'NO ADVERTISING'; }
#tv-tag { top: 1270px; font-size: 48px; font-weight: 650; color: #dfe3ea; }
#tv-url { position: absolute; left: 50%; top: 1380px; transform: translateX(-50%); background: #ec726f; color: #1d2433;
  font-size: 46px; font-weight: 800; padding: 12px 34px 16px; border-radius: 999px; white-space: nowrap; }
`;

const frameHtml = `<div id="tv-end">
  <div class="t" id="tv-here">Here we can say it:</div>
  ${logo.html}
  <div id="tv-namebox"><div id="tv-name">MySpeed<em>Puzzling</em></div><div id="tv-bar"></div></div>
  <div class="t" id="tv-tag">Where the champions log their times</div>
  <div id="tv-url">myspeedpuzzling.com</div>
</div>`;

const script = `
riseIn('#tv-here', 0.05);
gsap.set('#tv-namebox', { autoAlpha: 0 });
tl.fromTo('#tv-namebox', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, 0.6);
cue('bar-in', 0.6);
// the bar shakes once, then is ripped off to the right
tl.to('#tv-bar', { x: -10, duration: 0.05, yoyo: true, repeat: 3, ease: 'none' }, 1.75);
tl.to('#tv-bar', { x: 1100, rotation: 14, duration: 0.32, ease: 'power3.in' }, 2.0);
cue('rip', 2.0);
tl.set('#tv-bar', { autoAlpha: 0 }, 2.33);
tl.fromTo('#tv-name', { scale: 0.92 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', transformOrigin: '50% 50%', immediateRender: false }, 2.3);
cue('key', 2.32, { what: 'name revealed' });
${logo.script}
riseIn('#tv-tag', 2.75);
gsap.set('#tv-url', { autoAlpha: 0 });
tl.fromTo('#tv-url', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2.2)', immediateRender: false }, 3.15);
cue('pop', 3.2);
`;

const out = process.argv[2] ?? 'content/labs/TV1/out/end-reveal';
const html = composition({ key: 'tv-end-reveal', title: 'TV1 end reveal', duration: DURATION, frameHtml, css, script });
const r = await renderMotion({ key: 'tv-end-reveal', html, duration: DURATION, qaAt: [1.0, 4.8], coverAt: 4.8 }, out, { label: 'TV1 end reveal' });
console.log(JSON.stringify(r, null, 1));
