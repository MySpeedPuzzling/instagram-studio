// Reel "Lights on, lights off" (dark mode launch, owner 2026-12-29: "a screen and a lightbulb there from above, turning
// on/off, showing some picked screen in light/dark"). A bulb hangs over a phone; every pull of the cord turns the room
// AND the real MSP screen. The light tells the news, the dark tells what we'd rather not (lab DK1).
//   0.0  ON   splash, complete from frame 0: "Puzzling late? / Lights off." (logo, URL, phone, bulb)
//   dark OFF  "Dark mode / is here." (key cue = the music drop)
//   ask  ON   "You asked on / Monday evening." + the two feature requests (titles only, no names)
//   live OFF  "Live on / Tuesday morning." + "OK, we had already started."
//   look ON   "Most pages / have a new look." (two of them)
//   reds OFF  "The old design had / 78 different reds." + "Still tidying up." (13 × 6 pieces, each in one of the old reds)
//   icon ON   "100+ icons, / all our own." (108 of them down to the frame's edge; the next pull turns their lines white)
//   xmas OFF  "253 changes / on Christmas Day." + "Sorry, family." (that day's real change titles roll on the phone)
//   how  ON   "Dark mode follows / your phone."
//   pick OFF  a finger taps "Dark" on the real Appearance page and the room goes dark too: "Or you choose / in Appearance."
//   loop ON   the splash returns (= frame 0)
// Every scene: first the words, then (after about a second to read them) the animation, then the aside (owner, v3).
// The switches sit on half bars of 100 BPM. Text only in the Reel safe area; the phone may run under Instagram's UI.
import { frame, f1, type Variant } from '../design/house.ts';
import { escapeHtml as h } from '../design/page.ts';
import { generateJigsaw, sampleOutline } from '../pieces/jigsaw.ts';
import { FRAMES } from '../render/render.ts';
import { composition } from './kit.ts';
import { LOGO_CSS, logoExit } from './logo.ts';
import type { Motion } from './render.ts';

export interface Look { light: string; dark: string }
export interface DarkModeReelSpec {
  /** The same wall with the same bulb: lit (coral) and relit in code (navy). */
  wall: { on: string; off: string };
  /** Centre of the bulb's glass on the 1080 × 1920 frame. */
  bulb: { x: number; y: number; r: number };
  /** Real MSP pages (390 px wide, 3×) with invented players, in both looks. */
  screens: { puzzle: Look; me: Look; list: Look; appearance: Look };
  requests: { title: string; when: string }[];
  /** SVG inner markup of the app's own icons (24 × 24). */
  icons: string[];
  reds: string[];
  xmas: { count: number; titles: string[] };
}

const SAFE = FRAMES.reel.safe;
const CX = 540, INK = '#1d2433', HOT_ON = '#ffffff', WALL_ON = '#df6d67', CORAL = '#ec726f', SKY = '#69b3fe';
const PHONE = { w: 600, y: 690, ySplash: 850 };
const SCREEN = { pad: 16, r: 66 };
const HB = 1.2; // half a bar at 100 BPM

export function times() {
  const at = (n: number) => +(n * HB).toFixed(3);
  return { dark: at(2), ask: at(5), live: at(9), look: at(13), reds: at(16), icon: at(21), xmas: at(25), how: at(30), pick: at(33), loop: at(36), end: at(37) };
}

export function reelDarkModeMotion(v: Variant, s: DarkModeReelSpec): Motion {
  const key = 'reel-darkmode', T = times();
  const logo = logoExit({ cx: CX, cy: 440, width: 150 });
  const line = (id: string, top: number, text: string, on: boolean, cls = '') =>
    `<p class="dk-line ${cls}" id="${id}" data-qa-bg="${on ? WALL_ON : '#222a38'}" style="top:${top}px; color:${cls.includes('hot') ? (on ? HOT_ON : CORAL) : on ? INK : '#fff'}">${h(text)}</p>`;
  const beat = (id: string, on: boolean, a: string, b: string, sub?: string) =>
    `<div class="dk-beat" id="${id}">${line(`${id}-a`, 400, a, on)}${line(`${id}-b`, 494, b, on, 'hot')}${sub ? line(`${id}-c`, 604, sub, on, 'sub') : ''}</div>`;

  const shot = (id: string, l: Look) => `<div class="dk-shot" id="sh-${id}"><img class="lt" src="${l.light}" alt=""><img class="dk" src="${l.dark}" alt=""><b class="lt"></b><b class="dk"></b></div>`;
  const titles = s.xmas.titles.map(t => `<li>${h(t)}</li>`).join('');
  const phone = `<div id="phone" data-qa-ignore><div class="dk-screen">
    ${shot('puzzle', s.screens.puzzle)}${shot('me', s.screens.me)}${shot('list', s.screens.list)}${shot('appearance', s.screens.appearance)}
    <div class="dk-shot" id="sh-xmas"><ul id="roll">${titles}</ul><div class="dk-day">Changed on 25 December</div></div>
  </div><i class="dk-island"></i><i id="tap"></i></div>`;

  const requests = `<div id="reqs" data-qa-ignore>${s.requests.map((r, i) => `<div class="dk-req" id="req${i}"><b>${h(r.title)}</b><span class="q">Feature request · ${h(r.when)}</span><span class="dk q">Live · Tuesday</span></div>`).join('')}
    <div class="dk-req" id="req2"><b>And Android, of course</b><span class="dk q" style="opacity:1">Live · Tuesday</span><span>&nbsp;</span></div></div>`;

  const IC = { cols: 9, cell: 112, size: 72, y: 676, row: 104 };
  const icons = `<div id="icons" data-qa-ignore>${s.icons.map((d, i) => {
    const c = i % IC.cols, r = Math.floor(i / IC.cols), inRow = Math.min(IC.cols, s.icons.length - r * IC.cols);
    const x = CX - (inRow * IC.cell) / 2 + c * IC.cell + (IC.cell - IC.size) / 2;
    return `<svg class="dk-ic" style="left:${f1(x)}px; top:${IC.y + r * IC.row}px" width="${IC.size}" height="${IC.size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  }).join('')}</div>`;

  const RW = 850, jig = generateJigsaw({ cols: 13, rows: 6, width: RW, height: (RW / 13) * 6, seed: 78, x: 0, y: 0 });
  const reds = `<svg id="reds" data-qa-ignore width="${RW}" height="${f1((RW / 13) * 6)}" viewBox="0 0 ${RW} ${f1((RW / 13) * 6)}" style="left:${CX - RW / 2}px; top:760px">${jig.pieces.map((p, i) => `<path class="dk-red" d="${p.d}" fill="#${s.reds[i]}" stroke="#222a38" stroke-width="2"/>`).join('')}</svg>`;

  // the pull: a cotton cord tied through a hole punched in the piece's top tab
  const handle = generateJigsaw({ cols: 3, rows: 3, width: 252, height: 252, seed: 1 }).pieces.find(p => p.col === 1 && p.row === 1)!;
  const top = sampleOutline(handle.outline).reduce((m, q) => q[1] < m[1] ? q : m), hx = 80, hy = 672; // the hole's centre
  const HOLE = 5.5, ring = `M${hx - HOLE} ${hy} a${HOLE} ${HOLE} 0 1 0 ${2 * HOLE} 0 a${HOLE} ${HOLE} 0 1 0 ${-2 * HOLE} 0 Z`;
  const rope = (d: string, w: number) => `<path d="${d}" fill="none" stroke="#c9b48f" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff6e2" stroke-width="${w - 2.5}" stroke-linecap="round"/>`;
  const knot = hy - 34, twist = Array.from({ length: Math.floor((knot - 12) / 8) }, (_, i) => `M${hx - 3} ${i * 8 + 7} l6 -6`).join(' ');
  const cord = `<svg id="cord" data-qa-ignore width="160" height="900" viewBox="0 0 160 900" style="left:812px; top:-400px">
    ${rope(`M${hx + 1} ${knot} C${hx + 12} ${knot + 12} ${hx + 9} ${hy - 8} ${hx + 1} ${hy}`, 6)}
    <mask id="punch"><rect width="160" height="900" fill="#fff"/><path d="${ring}" fill="#000"/></mask>
    <g mask="url(#punch)"><g transform="translate(${f1(hx - top[0])} ${f1(hy - 12.5 - top[1])})"><path d="${handle.d}" fill="${SKY}"/></g></g>
    ${rope(`M${hx} 0 V${knot}`, 8)}<path d="${twist}" fill="none" stroke="#c9b48f" stroke-width="1.6"/>
    ${rope(`M${hx - 1} ${knot} C${hx - 11} ${knot + 12} ${hx - 8} ${hy - 8} ${hx} ${hy + 1}`, 6)}
    <ellipse cx="${hx}" cy="${knot}" rx="9.5" ry="8" fill="#fff6e2" stroke="#c9b48f" stroke-width="2"/><path d="M${hx - 7} ${knot + 3} Q${hx} ${knot - 5} ${hx + 7} ${knot - 3}" fill="none" stroke="#c9b48f" stroke-width="2"/></svg>`;

  const splash = `<div id="slogo">${logo.html}</div><div id="splash">
    ${line('sp-u', 536, 'myspeedpuzzling.com', true, 'site')}
    ${line('sp-a', 604, 'Puzzling late?', true, 'hook')}${line('sp-b', 712, 'Lights off.', true, 'hook hot')}</div>`;

  const body = `<div id="wall" data-qa-ignore><img src="${s.wall.on}" alt=""><img class="dk" src="${s.wall.off}" alt=""><i id="glow"></i></div>
  ${phone}${requests}${icons}${reds}${cord}${splash}
  ${beat('dark', false, 'Dark mode', 'is here.')}
  ${beat('ask', true, 'You asked on', 'Monday evening.')}
  ${beat('live', false, 'Live on', 'Tuesday morning.', 'OK, we had already started.')}
  ${beat('look', true, 'Most pages', 'have a new look.')}
  ${beat('red', false, 'The old design had', `${s.reds.length} different reds.`, 'Still tidying up.')}
  ${beat('icon', true, '100+ icons,', 'all our own.')}
  ${beat('xmas', false, `${s.xmas.count} changes`, 'on Christmas Day.', 'Sorry, family.')}
  ${beat('how', true, 'Dark mode follows', 'your phone.')}
  ${beat('pick', false, 'Or you choose', 'in Appearance.', 'At the foot of every page')}`;

  const css = LOGO_CSS + `
.hf > .h-head, .hf > .h-src { visibility: hidden; opacity: 0; }
#wall, #wall img { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
.dk { opacity: 0; }
#glow { position: absolute; left: ${s.bulb.x - 900}px; top: ${s.bulb.y - 900}px; width: 1800px; height: 1800px; mix-blend-mode: screen;
  background: radial-gradient(circle, rgba(255,240,205,.5) 0, rgba(255,226,170,.5) 9%, rgba(255,205,160,.26) 18%, rgba(255,190,160,.06) 32%, transparent 50%); }
.dk-line { position: absolute; left: 90px; width: 900px; margin: 0; text-align: center; white-space: nowrap; font-size: 86px; line-height: 1.05; font-weight: 700; letter-spacing: -.02em; }
.dk-line.hot { text-shadow: 0 2px 10px rgba(110,25,30,.28); }
.dk-line.sub { font-size: 44px; font-weight: 600; letter-spacing: 0; }
.dk-line.hook { font-size: 104px; } .dk-line.site { font-size: 34px; letter-spacing: 0; }
.dk-beat { position: absolute; inset: 0; visibility: hidden; }
#phone { position: absolute; left: ${CX - PHONE.w / 2}px; top: ${PHONE.y}px; width: ${PHONE.w}px; height: ${Math.round(PHONE.w * 2.1)}px; border-radius: 82px; background: #10141d;
  box-shadow: 0 0 0 4px #5d6880, 0 50px 90px rgba(20,10,30,.42); }
.dk-screen { position: absolute; inset: ${SCREEN.pad}px; border-radius: ${SCREEN.r}px; overflow: hidden; isolation: isolate; background: #0f1526; }
.dk-shot { position: absolute; inset: 0; visibility: hidden; } #sh-puzzle { visibility: visible; }
.dk-shot { background: #0f1526; } .dk-shot img { position: absolute; left: 0; top: 72px; width: 100%; }
.dk-shot b { position: absolute; left: 0; right: 0; top: 0; height: 74px; background: #f5f8fb; } .dk-shot b.dk { background: #0f1526; }
.dk-island { position: absolute; left: 50%; top: 34px; width: 150px; height: 40px; margin-left: -75px; border-radius: 20px; background: #05070c; }
#sh-xmas { background: #0f1526; }
#roll { position: absolute; left: 34px; right: 34px; top: 230px; margin: 0; padding: 0; list-style: none; color: #dfe3ea; font-size: 38px; line-height: 1.25; font-weight: 500; }
#roll li { padding: 24px 0; border-bottom: 2px solid #26304a; }
.dk-day { position: absolute; left: 0; right: 0; top: 0; padding: 104px 34px 26px; background: #1c243a; color: #fff; font-size: 38px; font-weight: 700; }
#tap { position: absolute; left: 118px; top: 502px; width: 104px; height: 104px; border-radius: 50%; background: rgba(105,179,254,.45); border: 5px solid #fff; box-sizing: border-box; box-shadow: 0 8px 24px rgba(20,10,30,.45); opacity: 0; }
#reqs, #icons, #reds { visibility: hidden; }
.dk-req { position: absolute; left: 120px; width: 840px; box-sizing: border-box; padding: 30px 48px; border-radius: 30px; background: #fff; color: ${INK}; box-shadow: 0 22px 50px rgba(20,10,30,.35); }
#req0 { top: 694px; } #req1 { top: 884px; } #req2 { top: 1070px; }
.dk-req b { display: block; font-size: 58px; font-weight: 700; } .dk-req span { font-size: 40px; } .dk-req span.dk { position: absolute; left: 48px; bottom: 30px; color: #ffb0ab; font-weight: 600; }
#icons { position: absolute; inset: 0; color: ${INK}; } .dk-ic { position: absolute; } .dk-ic .own-icon__tone { fill: rgba(255,255,255,.42); }
#reds, #cord { position: absolute; overflow: visible; } #cord { filter: drop-shadow(0 7px 7px rgba(20,10,30,.35)); }
#splash { position: absolute; inset: 0; }`;

  const script = `
const T = DATA.T;
// the light: walls, screens and cards turn together; ON flickers once like a real bulb
const DK = '#wall .dk, #phone .dk';
const pull = t => { tl.to('#cord', { y: 58, duration: 0.2, ease: 'power2.in' }, t - 0.2); tl.to('#cord', { y: 0, duration: 0.9, ease: 'elastic.out(1.1, 0.35)' }, t); cue('switch', t); };
// (the light screens hide behind the dark ones, or their edge shines through at the round corners)
const dim = t => { tl.to(DK, { opacity: 1, duration: 0.1, ease: 'none' }, t); tl.set('#phone .lt', { opacity: 0 }, t + 0.11); tl.to('#glow', { opacity: 0, duration: 0.14, ease: 'none' }, t); };
const off = t => { pull(t); dim(t); };
const on = t => { pull(t); tl.set('#phone .lt', { opacity: 1 }, t); [['1', 0], ['0.55', 0.07], ['0', 0.13]].forEach(([o, d], i) => { const lit = i === 0 ? 0.6 : i === 1 ? 0.35 : 1; tl.to(DK, { opacity: 1 - lit, duration: 0.05, ease: 'none' }, t + d); tl.to('#glow', { opacity: lit, duration: 0.05, ease: 'none' }, t + d); }); };
const say = (id, t, end) => { tl.set('#' + id, { autoAlpha: 1 }, t + 0.08);
  tl.fromTo('#' + id + ' .dk-line:not(.sub)', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.32, ease: 'power3.out', stagger: 0.14, immediateRender: false }, t + 0.12);
  tl.to('#' + id, { autoAlpha: 0, duration: 0.14 }, end - 0.18); };
const late = (id, t) => { tl.fromTo('#' + id, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, t); cue('accent', t); };
const screen = (id, t) => { tl.set('.dk-shot', { visibility: 'hidden' }, t); tl.set('#sh-' + id, { visibility: 'visible', x: 0, zIndex: 1 }, t); };
const next = (from, id, t) => { tl.set('#sh-' + from, { zIndex: 1 }, t); tl.set('#sh-' + id, { zIndex: 2, visibility: 'visible' }, t); tl.fromTo('#sh-' + id, { x: 600 }, { x: 0, duration: 0.35, ease: 'power3.out', immediateRender: false }, t); tl.set('#sh-' + from, { visibility: 'hidden' }, t + 0.36); };
const scroll = (id, t, d, y) => tl.fromTo('#sh-' + id + ' img', { y: 0 }, { y, duration: d, ease: 'sine.inOut', immediateRender: false }, t);
gsap.set('#phone', { y: DATA.dy });

// splash leaves as the light goes; the phone comes up
${logo.out(T.dark - 0.45)}
tl.to('#splash', { y: -50, autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, T.dark - 0.3);
tl.to('#phone', { y: 0, duration: 0.55, ease: 'power3.out' }, T.dark - 0.1);
off(T.dark); cue('key', T.dark); say('dark', T.dark, T.ask); scroll('puzzle', T.dark + 0.7, 1.4, -260); next('puzzle', 'me', T.dark + 2.2);

on(T.ask); say('ask', T.ask, T.live); tl.to('#phone', { y: 1300, duration: 0.45, ease: 'power2.in' }, T.ask - 0.2);
tl.set('#reqs', { autoAlpha: 1 }, T.ask + 0.2);
[0, 1].forEach(i => { tl.fromTo('#req' + i, { x: i ? 1120 : -1120, rotation: i ? 5 : -5 }, { x: 0, rotation: i ? 0.7 : -0.8, duration: 0.5, ease: 'back.out(1.2)' }, T.ask + 1.0 + i * 0.8); cue('land', T.ask + 1.25 + i * 0.8); });
tl.set('#req2', { x: 1120, autoAlpha: 0 }, 0); tl.set('#req2', { autoAlpha: 1 }, T.live + 2.0);
tl.fromTo('#req2', { x: 1120, rotation: 5 }, { x: 0, rotation: -0.8, duration: 0.5, ease: 'back.out(1.2)', immediateRender: false }, T.live + 2.0); cue('land', T.live + 2.25, { i: 2 });
off(T.live); say('live', T.live, T.look); late('live-c', T.live + 3.0);
tl.to('.dk-req', { backgroundColor: '#33405c', color: '#ffffff', duration: 0.12 }, T.live);
tl.to('.dk-req .q:not(.dk)', { opacity: 0, duration: 0.1 }, T.live + 1.0); tl.to('.dk-req .dk', { opacity: 1, duration: 0.2, stagger: 0.15 }, T.live + 1.1);
tl.to('#reqs', { y: 1300, duration: 0.4, ease: 'power2.in' }, T.look - 0.3); tl.set('#reqs', { autoAlpha: 0 }, T.look + 0.12);

screen('me', T.look - 0.4); tl.to('#phone', { y: 0, duration: 0.55, ease: 'power3.out' }, T.look);
on(T.look); say('look', T.look, T.reds); scroll('me', T.look + 0.6, 1.0, -180); next('me', 'list', T.look + 1.8); scroll('list', T.look + 2.2, 1.1, -200);
tl.to('#phone', { y: 1300, duration: 0.4, ease: 'power2.in' }, T.reds - 0.3);

off(T.reds); say('red', T.reds, T.icon); late('red-c', T.reds + 4.0); tl.set('#reds', { autoAlpha: 1 }, T.reds + 0.1);
tl.fromTo('.dk-red', { opacity: 0, x: i => ((i * 97) % 700) - 350, y: i => 500 + ((i * 53) % 400), rotation: i => ((i * 41) % 180) - 90, transformOrigin: '50% 50%' }, { opacity: 1, x: 0, y: 0, rotation: 0, duration: 0.6, ease: 'power3.out', stagger: { amount: 1.3 } }, T.reds + 1.5);
[2.0, 2.4, 2.8, 3.2].forEach((d, i) => cue('land', T.reds + d, { i }));
tl.to('#reds', { autoAlpha: 0, duration: 0.12 }, T.icon - 0.05);

on(T.icon); say('icon', T.icon, T.xmas); tl.set('#icons', { autoAlpha: 1 }, T.icon + 0.15);
tl.fromTo('.dk-ic', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, ease: 'back.out(2)', stagger: { amount: 1.4, from: 'start', grid: [12, 9] } }, T.icon + 0.9);

// the pull turns the icons' lines white before the phone takes their place
off(T.xmas); say('xmas', T.xmas, T.how); late('xmas-c', T.xmas + 2.2); screen('xmas', T.xmas + 0.02);
tl.to('#icons', { color: '#ffffff', duration: 0.1 }, T.xmas); tl.to('#icons', { autoAlpha: 0, duration: 0.2 }, T.xmas + 0.5);
tl.to('#phone', { y: 0, duration: 0.55, ease: 'power3.out' }, T.xmas + 0.5);
tl.fromTo('#roll', { y: 0 }, { y: -DATA.roll, duration: 2.9, ease: 'sine.inOut' }, T.xmas + 2.9);

screen('appearance', T.how + 0.02); on(T.how); say('how', T.how, T.pick); cue('outro', T.how);
// the finger picks "Dark": this time the phone switches the room
tl.fromTo('#tap', { opacity: 0, x: 120, y: 220, scale: 1.2 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.6, ease: 'power2.out' }, T.pick - 1.0);
tl.to('#tap', { scale: 0.78, duration: 0.12, ease: 'power2.in' }, T.pick - 0.14); tl.to('#tap', { scale: 1.25, opacity: 0, duration: 0.35 }, T.pick + 0.05);
dim(T.pick); cue('switch', T.pick); say('pick', T.pick, T.loop + 0.05); late('pick-c', T.pick + 0.8);

// back to frame 0
on(T.loop); screen('puzzle', T.loop + 0.02); tl.set('#sh-puzzle img', { y: 0 }, T.loop);
tl.to('#phone', { y: DATA.dy, duration: 0.5, ease: 'power3.inOut' }, T.loop);
tl.fromTo('#splash', { y: -50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: 'power2.out', immediateRender: false }, T.loop + 0.45);
${logo.back(T.loop + 0.5)}
tl.set({}, {}, ${T.end});`;

  const frameHtml = frame({ ground: 'navy', kind: 'story', kicker: 'Dark mode', device: v.device, src: '', masthead: true, body });
  return {
    key, duration: T.end, coverAt: 0, safe: SAFE,
    qaAt: [0, T.dark + 1.5, T.dark + 3, T.ask + 2.8, T.live + 3.8, T.look + 1.5, T.look + 2.9, T.reds + 1, T.reds + 4.8, T.icon + 3.4, T.xmas + 0.3, T.xmas + 2.7, T.xmas + 5, T.how + 1.5, T.how + 3.4, T.pick + 2, T.end - 0.02],
    html: composition({ key, title: 'Reel: Lights on, lights off (dark mode)', duration: T.end, frameHtml, css, data: { T, dy: PHONE.ySplash - PHONE.y, roll: 420 }, script }),
  };
}
