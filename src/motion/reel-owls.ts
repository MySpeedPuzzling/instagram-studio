// Reel "Puzzle o'clock" (2026-11-25; idea C1 night owls as a 24-hour dial). Drawn in code only: a sunburst of 24
// bars (stopwatch starts per local hour) under a sweeping clock hand. ~23 s, payoff early, one number per beat.
//   0.0–5.0   splash: logo, myspeedpuzzling.com, "When is puzzle o'clock?"; the hand sweeps 00:00 → 24:00 and each
//             hour's bar grows as it passes; the peak bar (20:00) lights up coral
//   5.4–10.6  "Puzzle o'clock / 8 pm. The busiest hour to start the stopwatch." (the dial dims, the peak stays)
//   10.8–16.4 the night owls: N puzzles started between 2 and 5 am; the hand runs on to 02:00, a coral arc marks the
//             empty corner. "Night owls, we see you."
//   16.6–22.0 the ask: "When's your puzzle o'clock?" + a specific send line
//   22.0–22.9 loop: the bars shrink back, the hand rewinds to 00:00, the splash returns (= frame 0)
// Text only in the Reel safe area (x 60–960, y 220–1250); the dial may run to ~1460.
import { X0, f1, frame, hero, heroFit, posterTopPath, seamReach, type Variant } from '../design/house.ts';
import { fmtInt } from '../design/page.ts';
import { FRAMES } from '../render/render.ts';
import { composition } from './kit.ts';
import { LOGO_CSS, logoExit } from './logo.ts';
import type { Motion } from './render.ts';
import { OWL_HOURS, type ReelOwlsSpec } from '../posts/reel-owls.ts';

const SAFE = FRAMES.reel.safe;
const RX = SAFE.x1, RW = RX - X0, CX = X0 + RW / 2;
const T = { sweep0: 0.3, sweep1: 4.3, splashOut: 5.0, peak: 5.4, owl: 10.8, ask: 16.6, loop: 22.0 } as const;
const DURATION = 22.9;
/** The dial: centre, inner radius (where bars start), longest bar, bar width. */
// Review 2026-12-02 (Haiku/Sonnet/Opus): bigger, and centred on the bars' bounding box (evening bars are long, morning
// ones short, so the disc sits right of the text column's centre); y 914–1550 with the ring at its peak.
const D = { cx: CX + 70, cy: 1210, rIn: 160, len: 300, bw: 30, hand: 70 };
/** The closing card's paper-cut scene (lab OW1, Z-Image Turbo, seed 402) under a navy band; the seam sits 60 px under the text. */
export const OWL_PLATE = 'content/labs/OW1/stills/owl-night-402.png';
const ASK_TEXT_BOTTOM = 800;
const SEAM = ASK_TEXT_BOTTOM + 60 + Math.ceil(seamReach().up);

function dial(s: ReelOwlsSpec) {
  const max = Math.max(...s.hours);
  const bars = s.hours.map((n, hr) => {
    const len = Math.max(5, (n / max) * D.len);
    const cls = hr === s.peakHour ? ' peak' : (OWL_HOURS as readonly number[]).includes(hr) ? ' owl' : '';
    return `<g transform="rotate(${hr * 15} ${D.cx} ${D.cy})"><rect class="ow-bar${cls}" data-h="${hr}" x="${f1(D.cx - D.bw / 2)}" y="${f1(D.cy - D.rIn - len)}" width="${D.bw}" height="${f1(len)}" rx="${D.bw / 2}"/></g>`;
  }).join('');
  const ticks = [0, 6, 12, 18].map(hr => `<g transform="rotate(${hr * 15} ${D.cx} ${D.cy})"><rect class="ow-tick" x="${D.cx - 3}" y="${D.cy - D.rIn + 10}" width="6" height="16" rx="3"/></g>`).join('');
  // hour labels inside the face so the 24-hour dial can't read as a 12-hour clock (8 pm sat at "10 o'clock")
  const rL = D.rIn - 34;
  const labels = [0, 6, 12, 18].map(hr => { const a = hr * 15 * Math.PI / 180;
    return `<text class="ow-hl" x="${f1(D.cx + rL * Math.sin(a))}" y="${f1(D.cy - rL * Math.cos(a) + 10)}" text-anchor="middle">${String(hr).padStart(2, '0')}</text>`; }).join('');
  // the night-owl corner: an arc just outside the bars from 02:00 to 05:00
  const rA = D.rIn + 46, a0 = (2 * 15 - 7) * Math.PI / 180, a1 = (4 * 15 + 7) * Math.PI / 180;
  const pt = (a: number) => `${f1(D.cx + rA * Math.sin(a))} ${f1(D.cy - rA * Math.cos(a))}`;
  const arc = `<path id="owlarc" d="M ${pt(a0)} A ${rA} ${rA} 0 0 1 ${pt(a1)}" fill="none" stroke="#ffb0ab" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 20"/>`;
  const hand = `<g id="hand"><line x1="${D.cx}" y1="${D.cy - D.rIn + 2}" x2="${D.cx}" y2="${D.cy - D.rIn - D.hand}" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/><circle cx="${D.cx}" cy="${D.cy - D.rIn - D.hand}" r="11" fill="#ffffff"/></g>`;
  const face = `<circle cx="${D.cx}" cy="${D.cy}" r="${D.rIn - 4}" fill="#1a202c"/>`;
  return `<svg id="dial" width="1080" height="1920" viewBox="0 0 1080 1920" aria-hidden="true">${face}${labels}${arc}${bars}${hand}</svg>
  <p id="readout" class="ow-readout" style="top:${D.cy - 29}px">00:00</p>`;
}

export function reelOwlsMotion(v: Variant, s: ReelOwlsSpec): Motion {
  const key = 'reel-owls';
  const logo = logoExit({ cx: CX, cy: 390, width: 220 });
  const date = s.queriedAt.slice(0, 10);
  const src = (top: number) => `<p class="ow-src" style="top:${top}px">Stopwatch starts, Central European Time<br><b>myspeedpuzzling.com</b> · data ${date}</p>`;
  const peakLabel = `${s.peakHour % 12 || 12} ${s.peakHour < 12 ? 'am' : 'pm'}`;

  const splash = `<div id="slogo">${logo.html}</div>
  <div id="splash">
    <p class="ow-site" style="top:505px">myspeedpuzzling.com</p>
    <p class="ow-line" style="top:590px">When is</p>
    <p class="ow-line hot" style="top:700px">puzzle o'clock?</p>
  </div>`;

  const peak = `<div id="peak">
    <p class="ow-line hot" style="top:450px">Puzzle o'clock</p>
    <p class="ow-sub" style="top:575px">${peakLabel}. The busiest hour<br>to start the stopwatch.</p>
    <p class="ow-wink" style="top:715px">Dishes can wait.</p>
    ${src(790)}
  </div>`;

  const size = heroFit(fmtInt(s.owls), 260, RW - 40);
  const owl = `<div id="owl">
    ${hero(fmtInt(s.owls), { size, baseline: 600, center: true, hot: true }).replace('<p class="h-big', '<p id="owln" class="h-big')}
    <p class="ow-sub" style="top:630px">puzzles started between 2 and 5 am.</p>
    <p class="ow-wink" style="top:710px">Night owls, we see you.</p>
    ${src(790)}
  </div>`;

  const ask = `<div id="ask">
    <p class="ow-line s" style="top:440px">When's your</p>
    <p class="ow-line hot" style="top:540px">puzzle o'clock?</p>
    <p class="ow-sub" style="top:680px">Send this to your<br>night-owl puzzle buddy.</p>
  </div>`;

  const scene = `<div id="scene" style="top:${SEAM - 60}px"><img src="/${OWL_PLATE}" alt=""></div>
  <svg id="sceneband" width="1080" height="1920" viewBox="0 0 1080 1920" aria-hidden="true"><path d="${posterTopPath(SEAM)}" fill="#222a38"/></svg>`;
  const body = `${dial(s)}${scene}${splash}${peak}${owl}${ask}`;

  const css = LOGO_CSS + `
#peak, #owl, #ask, #scene, #sceneband { visibility: hidden; opacity: 0; }
#scene { position: absolute; left: 0; width: 1080px; height: ${1920 - SEAM + 60}px; overflow: hidden; }
#scene img { width: 1080px; height: 1080px; display: block; transform-origin: 50% 75%; }
#sceneband { position: absolute; left: 0; top: 0; }
#ask { z-index: 3; }
.hf > .h-head, .hf > .h-src { visibility: hidden; opacity: 0; z-index: 4; }
#dial { position: absolute; left: 0; top: 0; overflow: visible; }
.ow-bar { fill: #69b3fe; }
.ow-bar.peak { fill: #ec726f; }
.ow-bar.owl.lit { fill: #ffb0ab; }
.ow-tick { fill: #4a5468; }
.ow-hl { font-size: 26px; font-weight: 700; fill: #535c70; font-variant-numeric: tabular-nums; }
.ow-readout { position: absolute; left: ${D.cx - 80}px; width: 160px; text-align: center; font-size: 56px; font-weight: 700; line-height: 1; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; color: var(--g-ink); }
.ow-site { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-size: 32px; font-weight: 700; color: var(--g-ink); }
.ow-line { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-size: 96px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: var(--g-ink); white-space: nowrap; }
.ow-line.s { font-size: 76px; }
.ow-line.hot { color: var(--g-hot); }
.ow-sub { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-size: 46px; font-weight: 500; line-height: 1.25; color: var(--g-soft); }
.ow-wink { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-size: 46px; font-weight: 500; font-style: italic; color: var(--g-accent); }
.ow-src { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-size: 30px; font-weight: 500; line-height: 1.35; color: var(--g-soft); }
`;

  const frameHtml = frame({ ground: 'navy', kind: 'story', kicker: "Puzzle o'clock", device: v.device, src: '', rows: { headTop: 296 }, masthead: true, body });

  const script = `
const D = DATA, T = D.T, $ = id => document.getElementById(id);
const show = (sel, at, dur) => tl.to(sel, { autoAlpha: 1, duration: dur ?? 0.3 }, at);
const hide = (sel, at, dur) => tl.to(sel, { autoAlpha: 0, duration: dur ?? 0.25 }, at);
const MAST = '.hf > .h-head';
const ORIGIN = D.cx + ' ' + D.cy;
const pad = n => String(n).padStart(2, '0');

// ---- the hand: rotation in hours (0–24+); the readout shows the whole hour it points at
const clk = { h: 0 };
const showClk = () => { $('readout').textContent = pad(Math.floor(clk.h + 1e-6) % 24) + ':00'; gsap.set('#hand', { rotation: clk.h * 15, svgOrigin: ORIGIN }); };
showClk();
tl.fromTo(clk, { h: 0 }, { h: 24, duration: T.sweep1 - T.sweep0, ease: 'none', onUpdate: showClk }, T.sweep0);
// each bar grows as the hand passes its hour
gsap.set('.ow-bar', { scaleY: 0, transformOrigin: '50% 100%' });
for (let hr = 0; hr < 24; hr++) {
  const at = T.sweep0 + (hr + 0.5) / 24 * (T.sweep1 - T.sweep0);
  tl.fromTo('.ow-bar[data-h="' + hr + '"]', { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: 'back.out(1.6)', immediateRender: false }, at);
  if (hr % 2 === 0) cue('tick', at, { hr });
}
gsap.set('#owlarc', { autoAlpha: 0 });
// the peak lights up
tl.to(clk, { h: D.peak, duration: 0.25, ease: 'power2.out', onUpdate: showClk }, T.sweep1);
tl.to('.ow-bar.peak', { scaleY: 1.18, transformOrigin: '50% 100%', duration: 0.15, ease: 'power1.out' }, T.sweep1 + 0.15);
tl.to('.ow-bar.peak', { scaleY: 1, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(3)' }, T.sweep1 + 0.3);
flash('#readout', T.sweep1 + 0.15);
cue('key', T.sweep1 + 0.15, { what: 'the peak hour lights up' });

// ---- splash leaves; the peak
${logo.out(T.splashOut)}
tl.to('#splash > *', { y: -60, autoAlpha: 0, duration: 0.22, ease: 'power2.in', stagger: 0.03 }, T.splashOut + 0.05);
tl.set('#splash', { autoAlpha: 0 }, T.splashOut + 0.5);
show(MAST, T.splashOut + 0.68);
tl.to('.ow-bar:not(.peak)', { opacity: 0.3, duration: 0.4 }, T.peak);
show('#peak', T.peak, 0.01);
riseIn('#peak > .ow-line, #peak > .ow-sub', T.peak + 0.1, { stagger: 0.5, dur: 0.35 });
riseIn('#peak > .ow-wink', T.peak + 1.9, { dur: 0.35 });
riseIn('#peak > .ow-src', T.peak + 2.3, { dur: 0.3 });
// the peak keeps breathing while the text holds (Opus: 7.5–11 s was a still frame)
tl.fromTo('.ow-bar.peak', { scaleY: 1 }, { scaleY: 1.07, transformOrigin: '50% 100%', duration: 0.6, repeat: 5, yoyo: true, ease: 'sine.inOut', immediateRender: false }, T.peak + 1.0);
hide('#peak', T.owl - 0.3);

// ---- the night owls: the hand runs on to 02:00, the empty corner lights up
tl.to(clk, { h: 24 + 2, duration: 0.8, ease: 'power3.inOut', onUpdate: showClk }, T.owl - 0.2);
tl.to('.ow-bar', { opacity: 0.3, duration: 0.3 }, T.owl);
tl.set('.ow-bar.owl', { attr: { class: 'ow-bar owl lit' } }, T.owl + 0.4);
tl.to('.ow-bar.owl', { opacity: 1, duration: 0.3 }, T.owl + 0.4);
tl.fromTo('#owlarc', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, immediateRender: false }, T.owl + 0.5);
tl.fromTo('#owlarc', { strokeOpacity: 1 }, { strokeOpacity: 0.55, duration: 0.5, repeat: 5, yoyo: true, ease: 'sine.inOut', immediateRender: false }, T.owl + 0.9);
show('#owl', T.owl, 0.01);
countUp('#owln', D.owls, T.owl + 0.4, 0.9);
riseIn('#owl .ow-sub', T.owl + 0.9, { dur: 0.35 });
riseIn('#owl .ow-wink', T.owl + 2.0, { dur: 0.35 });
riseIn('#owl .ow-src', T.owl + 2.4, { dur: 0.3 });
hide(['#owl', '#owlarc'], T.ask - 0.3);

// ---- ask: the dial gives way to the night-owl scene (push-in)
hide('#dial, #readout', T.ask - 0.3, 0.3);
tl.set('#sceneband', { autoAlpha: 1 }, T.ask - 0.3);
tl.fromTo('#scene', { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', immediateRender: false }, T.ask - 0.2);
tl.fromTo('#scene img', { scale: 1 }, { scale: 1.07, duration: T.loop - T.ask + 0.4, ease: 'none', immediateRender: false }, T.ask - 0.2);
cue('reveal', T.ask - 0.2, { what: 'the night-owl scene' });
show('#ask', T.ask, 0.01);
riseIn('#ask > *', T.ask, { stagger: 0.5, dur: 0.35 });
cue('outro', T.ask, { what: 'the question' });

// ---- loop: bars shrink, the hand rewinds to 00:00, the splash returns (= frame 0)
hide(['#ask', MAST, '#scene', '#sceneband'], T.loop, 0.25);
tl.to('.ow-bar', { opacity: 1, duration: 0.01 }, T.loop);
show('#dial, #readout', T.loop + 0.05, 0.25);
tl.to('.ow-bar', { scaleY: 0, duration: 0.4, ease: 'power2.in', stagger: 0.01 }, T.loop + 0.1);
tl.set('.ow-bar.owl', { attr: { class: 'ow-bar owl' } }, T.loop);
tl.to(clk, { h: 24, duration: 0.6, ease: 'power2.inOut', onUpdate: showClk }, T.loop + 0.1);
cue('rewind', T.loop + 0.1, { dur: 0.6 });
tl.set('#splash', { autoAlpha: 1 }, T.loop + 0.3);
tl.fromTo('#splash > *', { y: -60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out', stagger: 0.05, immediateRender: false }, T.loop + 0.3);
${logo.back(T.loop + 0.4)}
tl.set({}, {}, ${DURATION});
`;
  const data = { T, cx: D.cx, cy: D.cy, peak: s.peakHour, owls: s.owls };
  return {
    key, duration: DURATION, coverAt: 0.05, // the published cover is tags.cover_ms (4700: the question over the lit dial)
    safe: SAFE,
    qaAt: [0.05, 2.3, T.sweep1 + 0.5, T.peak + 2.5, T.owl + 3.0, T.ask + 2.5, T.loop - 0.1, DURATION - 0.05],
    html: composition({ key, title: "Reel Puzzle o'clock", duration: DURATION, frameHtml, css, data, script }),
  };
}
