// Reel "You can't surprise a puzzler" (gift vouchers, owner 2026-12-10; concept "the shake test", src/posts/reel-gift.ts).
// One short line per beat, held long enough to read twice; the joke beats get time.
//   0.0–2.6   splash, complete from frame 0: logo, myspeedpuzzling.com, "You can't surprise / a puzzler." / "We shake
//             every present." over the paper-cut tree with presents (AI plate under a navy band with the poster seam)
//   p1        coral present rattles → "1000 pieces."
//   p2        sky present rattles → "500. Probably a cat."
//   p3        striped present rattles → "Already solved it." + the data line (puzzlers with 100+ different puzzles)
//   env       the envelope: shake, no rattle (the music steps back) → "It doesn't rattle." / "Finally, a surprise."
//   reveal    (key cue = the music drop) the four voucher cards fly out into a fan: "A MySpeedPuzzling gift voucher." /
//             "3, 6, 9 or 12 months of membership"
//   pick      the cards rearrange 2×2: "4 colours. Pick yours." (owner 2026-12-10: no puzzler types)
//   offer     "By e-mail, in seconds." / "Even on the 24th." / "From €18 for 3 months" / myspeedpuzzling.com
//   send      back at the tree: "Send this to whoever / buys your presents."
//   loop      the splash text returns over the same tree (= frame 0)
// Text only in the Reel safe area (x 60–960, y 220–1250); art may run to ~y 1500.
import { GROUNDS, W, X0, f1, frame, posterTopPath, type Variant } from '../design/house.ts';
import { escapeHtml as h, fmtInt } from '../design/page.ts';
import { FRAMES } from '../render/render.ts';
import { composition } from './kit.ts';
import { LOGO_CSS, logoExit } from './logo.ts';
import type { Motion } from './render.ts';
import { GIFT, type GiftPlate, type ReelGiftSpec } from '../posts/reel-gift.ts';

const SAFE = FRAMES.reel.safe;
const RX = SAFE.x1, RW = RX - X0, CX = X0 + RW / 2;
const SPLASH_SEAM = 950;
const SEAM = 720;

export function times() {
  // owner rules: picture/joke beats ~3.5–4 s, a number beat ~5 s, the end card ~4.5 s; slower rather than faster
  // the music grid (lab/music/gv1_briefs.json, 104 BPM): the drop on the reveal, the pick 2 bars later, the send line 6 bars
  const BAR = 240 / 104;
  const p1 = 2.9, p2 = p1 + 3.6, p3 = p2 + 3.8, env = p3 + 4.6, reveal = env + 4.2, pick = reveal + 2 * BAR, send = reveal + 6 * BAR, offer = send - 4.05, loop = send + 4.2;
  return { splashOut: 2.6, p1, p2, p3, env, reveal, pick, offer, send, loop, end: loop + 1.0 };
}

/** Card geometry (the app's voucher art is 3526 × 1520; positions as fractions of it, from GenerateVoucherImage). */
const CARD = { w: 760, ratio: 1487 / 3455 };
const CH = Math.round(CARD.w * CARD.ratio);
const FAN = { cx: CX, cy: 860, angles: [-6, -2, 2, 6], origin: '50% 260%', scale: 0.86 };
/** The 2×2 grid of the pick beat: card centres and the scale. */
const GRID = { scale: 0.55, xs: [CX - 222, CX + 222], ys: [690, 960], tilt: [-3, 2, 2, -2] };

/** Where card() puts a card (its centre, unscaled size): the Story moves and scales copies from here. */
export const CARD_AT = { x: FAN.cx, y: FAN.cy, w: CARD.w, h: CH };

export function card(i: number, s: ReelGiftSpec, months: number) {
  const k = (f: number) => f1(CARD.w * f);
  return `<div class="gv-card" data-qa-ignore id="card${i}" style="left:${f1(FAN.cx - CARD.w / 2)}px; top:${f1(FAN.cy - CH / 2)}px; width:${CARD.w}px; height:${CH}px; background-image:url('${s.card.bg[i]}')">
    <img class="gv-qr" src="${s.card.qr}" alt="" style="left:${f1(CARD.w * 0.682)}px; top:${f1(CH * 0.345)}px; width:${k(0.142)}px; height:${k(0.142)}px">
    <p class="gv-val" style="left:${f1(CARD.w * 0.425)}px; top:${f1(CH * 0.763)}px; font-size:${k(0.0425)}px">${months} months of membership</p>
    <p class="gv-code" style="left:${f1(CARD.w * 0.896)}px; top:${f1(CH * 0.5)}px; font-size:${k(0.0312)}px">${h(GIFT.fakeCode)}</p>
    <p class="gv-date" style="left:${f1(CARD.w * 0.103)}px; top:${f1(CH * 0.5)}px; font-size:${k(0.024)}px">${h(GIFT.fakeValid)}</p>
  </div>`;
}

function plate(id: string, p: GiftPlate, top: number, height: number, cls = '') {
  return `<div class="gv-plate ${cls}" id="${id}" style="top:${top}px; height:${height}px"><img class="gv-pl" src="${p.src}" alt="" style="object-position:${p.pos ?? '50% 50%'}"></div>`;
}

/** The voucher card's own CSS (fonts and print positions), shared with the Story. */
export const cardCss = (s: ReelGiftSpec) => `
@font-face { font-family: 'LazyDog'; src: url('${s.card.lazyDog}'); }
@font-face { font-family: 'CourierPrimeB'; src: url('${s.card.courier}'); font-weight: 700; }
.gv-card { position: absolute; background-size: 100% 100%; filter: drop-shadow(0 18px 28px rgba(0,0,0,0.45)); }
.gv-qr { position: absolute; }
.gv-val { position: absolute; margin: 0; transform: translate(-50%, -50%); font-family: 'LazyDog'; color: #444343; white-space: nowrap; }
.gv-code, .gv-date { position: absolute; margin: 0; transform: translate(-50%, -50%) rotate(-90deg); font-family: 'CourierPrimeB'; font-weight: 700; color: #000; white-space: nowrap; letter-spacing: 0.04em; }
.gv-code { transform: translate(-50%, -50%) rotate(90deg); }
`;

export function reelGiftMotion(v: Variant, s: ReelGiftSpec): Motion {
  const key = 'reel-gift';
  const T = times(), DURATION = T.end;
  const navy = GROUNDS.navy;
  const logo = logoExit({ cx: CX, cy: 400, width: 210 });
  const band = (id: string, seam: number) => `<svg class="gv-band" id="${id}" width="${W}" height="1920" viewBox="0 0 ${W} 1920" aria-hidden="true"><path d="${posterTopPath(seam)}" fill="${navy.bg}"/></svg>`;

  const scenes = `
  ${plate('pl-tree', s.plates.tree, SPLASH_SEAM - 140, 1690 - (SPLASH_SEAM - 140))}
  ${plate('pl-coral', s.plates.coral, 400, 1300, 'gv-small')}
  ${plate('pl-sky', s.plates.sky, 400, 1300, 'gv-small')}
  ${plate('pl-white', s.plates.white, 400, 1300, 'gv-small')}
  ${plate('pl-env', s.plates.envelope, 400, 1300, 'gv-small')}
  ${band('band-splash', SPLASH_SEAM)}
  ${band('band', SEAM)}`;

  const splash = `<div id="slogo">${logo.html}</div>
  <div id="splash">
    <p class="gv-site" style="top:520px">myspeedpuzzling.com</p>
    <p class="gv-c gv-hook" style="top:592px">You can't surprise</p>
    <p class="gv-c gv-hook hot" style="top:690px">a puzzler.</p>
    <p class="gv-c gv-sub" style="top:812px">We shake every present.</p>
  </div>`;

  const lines = `
  <p class="gv-tag" id="tag1" style="left:96px; top:640px">rattle rattle</p>
  <p class="gv-tag" id="tag2" style="left:600px; top:650px; transform: rotate(7deg)">rattle rattle</p>
  <p class="gv-tag" id="tag3" style="left:96px; top:640px">rattle rattle</p>
  <p class="gv-line" id="l1" style="top:430px">1000 pieces.</p>
  <p class="gv-line" id="l2a" style="top:400px">500 pieces.</p>
  <p class="gv-line hot" id="l2b" style="top:500px">Probably a cat.</p>
  <p class="gv-line" id="l3" style="top:380px">Already solved it.</p>
  <p class="gv-sub2" id="l3s" style="top:496px">${fmtInt(s.solved100)} of our puzzlers have solved<br>100+ different puzzles.</p>
  <p class="gv-line" id="l4a" style="top:400px">It doesn't rattle.</p>
  <p class="gv-line hot" id="l4b" style="top:500px">Finally, a surprise.</p>
  <div id="rev">
    <p class="gv-line" style="top:300px">A MySpeedPuzzling</p>
    <p class="gv-line hot" style="top:396px">gift voucher.</p>
    <p class="gv-sub2" style="top:1180px">3, 6, 9 or 12 months of membership</p>
  </div>
  <div id="pick">
    <p class="gv-line" style="top:300px">4 colours.</p>
    <p class="gv-line hot" style="top:396px">Pick yours.</p>
  </div>
  <div id="offer">
    <p class="gv-line" style="top:300px">By e-mail, in seconds.</p>
    <p class="gv-line hot" style="top:396px">Even on the 24th.</p>
    <p class="gv-price" style="top:1110px">From €${GIFT.eur[3]} for 3 months</p>
    <p class="gv-sub2" style="top:1182px">myspeedpuzzling.com</p>
  </div>
  <div id="send">
    <p class="gv-line" style="top:560px">Send this to whoever</p>
    <p class="gv-line hot" style="top:660px">buys your presents.</p>
  </div>`;

  const cards = `<div id="cards">${[0, 1, 2, 3].map(i => card(i, s, GIFT.months[i])).join('')}</div>`;
  const body = `${scenes}${cards}${splash}${lines}`;

  const css = LOGO_CSS + cardCss(s) + `
.hf > .h-head, .hf > .h-src { visibility: hidden; opacity: 0; }
#pl-coral, #pl-sky, #pl-white, #pl-env, #band, #rev, #pick, #offer, #send, .gv-card { visibility: hidden; opacity: 0; }
#l1, #l2a, #l2b, #l3, #l3s, #l4a, #l4b, #rev > *, #pick .gv-line, #offer > *, #send > * { opacity: 0; }
.gv-plate { position: absolute; left: 0; width: ${W}px; overflow: hidden; background: ${navy.bg}; }
.gv-plate::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 160px; background: linear-gradient(rgba(34,42,56,0), ${navy.bg}); }
.gv-small .gv-pl { transform: scale(0.74);  -webkit-mask-image: radial-gradient(ellipse 58% 56% at 50% 50%, #000 62%, transparent 100%); mask-image: radial-gradient(ellipse 58% 56% at 50% 50%, #000 62%, transparent 100%); }
.gv-tag { position: absolute; margin: 0; font-size: 54px; font-weight: 800; font-style: italic; color: var(--g-hot); transform: rotate(-8deg); white-space: nowrap; opacity: 0; }
.gv-pl { position: absolute; inset: -40px; width: calc(100% + 80px); height: calc(100% + 80px); object-fit: cover; }
.gv-band { position: absolute; left: 0; top: 0; }
.gv-site { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-size: 32px; font-weight: 700; color: var(--g-ink); }
.gv-c { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-weight: 700; line-height: 1; letter-spacing: -0.02em; white-space: nowrap; color: var(--g-ink); }
.gv-hook { font-size: 92px; }
.gv-hook.hot, .gv-line.hot { color: var(--g-hot); }
.gv-sub { font-size: 46px; font-weight: 600; letter-spacing: 0; color: var(--g-soft); }
.gv-line { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-size: 84px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: var(--g-ink); white-space: nowrap; margin: 0; }
.gv-sub2 { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-size: 44px; font-weight: 500; line-height: 1.25; color: var(--g-soft); margin: 0; }
.gv-price { position: absolute; left: ${X0}px; width: ${RW}px; text-align: center; font-size: 50px; font-weight: 700; color: var(--g-ink); margin: 0; }
#cards { position: absolute; inset: 0; z-index: 3; }
#rev, #pick, #offer, #send { position: absolute; inset: 0; z-index: 4; }
#pick .gv-line, #rev .gv-line, #offer .gv-line { z-index: 4; }
`;

  const frameHtml = frame({ ground: 'navy', kind: 'story', kicker: 'Gift a voucher', device: v.device, src: '', rows: { headTop: 296 }, masthead: true, body });

  const script = `
const D = DATA, T = D.T;
const show = (sel, at, dur) => tl.to(sel, { autoAlpha: 1, duration: dur ?? 0.3 }, at);
const hide = (sel, at, dur) => tl.to(sel, { autoAlpha: 0, duration: dur ?? 0.25 }, at);
// a plate fades in over the previous one (never a hard cut in view), then drifts in slowly
// presents and the envelope are shown smaller (base 0.74), so they sit above Instagram's bottom UI
const plateIn = (id, at, out, base) => { const b = base ?? 0.74; tl.fromTo(id, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, immediateRender: false }, at);
  tl.fromTo(id + ' .gv-pl', { scale: b }, { scale: b * 1.05, duration: out - at, ease: 'none', immediateRender: false }, at); };
// the rattle: quick small rotations and side steps of the present, around its bottom
// "rattle rattle" next to the shaking present: the joke reads with the sound off too
const tag = (id, at) => { tl.fromTo(id, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.18, ease: 'back.out(2)', immediateRender: false }, at); tl.to(id, { opacity: 0, duration: 0.2 }, at + 1.1); };
const shake = (id, at, n, quiet) => { tl.to(id + ' .gv-pl', { keyframes: Array.from({ length: n }, (_, i) => ({ rotation: i % 2 ? -2.4 : 2.4, x: i % 2 ? -14 : 14, duration: 0.075 })).concat([{ rotation: 0, x: 0, duration: 0.1 }]), transformOrigin: '50% 62%' }, at); if (!quiet) cue('rattle', at, { dur: n * 0.075 }); };

// ---- splash (frame 0 complete) → leaves; the tree band slides up to the scene band
${logo.out(T.splashOut)}
tl.to('#splash > *', { y: -60, autoAlpha: 0, duration: 0.22, ease: 'power2.in', stagger: 0.03 }, T.splashOut + 0.05);
tl.set('#splash', { autoAlpha: 0 }, T.splashOut + 0.5);

// ---- 1: coral present
show('#band', T.p1 - 0.3, 0.3); hide('#band-splash', T.p1 - 0.2, 0.2);
plateIn('#pl-coral', T.p1 - 0.3, T.p2);
tl.set('#pl-tree', { autoAlpha: 0 }, T.p1 + 0.05);
shake('#pl-coral', T.p1 + 0.35, 8); tag('#tag1', T.p1 + 0.35);
riseIn('#l1', T.p1 + 1.15, { dur: 0.35 });
hide('#l1', T.p2 - 0.25, 0.2);

// ---- 2: sky present
plateIn('#pl-sky', T.p2 - 0.3, T.p3);
tl.set('#pl-coral', { autoAlpha: 0 }, T.p2 + 0.05);
shake('#pl-sky', T.p2 + 0.35, 8); tag('#tag2', T.p2 + 0.35);
riseIn('#l2a', T.p2 + 1.15, { dur: 0.35 });
riseIn('#l2b', T.p2 + 1.95, { dur: 0.35 });
cue('punch', T.p2 + 1.95);
hide(['#l2a', '#l2b'], T.p3 - 0.25, 0.2);

// ---- 3: striped present + the data line
plateIn('#pl-white', T.p3 - 0.3, T.env);
tl.set('#pl-sky', { autoAlpha: 0 }, T.p3 + 0.05);
shake('#pl-white', T.p3 + 0.35, 8); tag('#tag3', T.p3 + 0.35);
riseIn('#l3', T.p3 + 1.15, { dur: 0.35 });
riseIn('#l3s', T.p3 + 1.75, { dur: 0.35 });
hide(['#l3', '#l3s'], T.env - 0.25, 0.2);

// ---- 4: the envelope: shake… nothing
plateIn('#pl-env', T.env - 0.3, T.reveal + 1.0);
tl.set('#pl-white', { autoAlpha: 0 }, T.env + 0.05);
shake('#pl-env', T.env + 0.35, 6, true);
cue('dip', T.env + 0.35, { db: 6 });   // owner 2026-12-10: a full silence felt weird; the music only steps back
riseIn('#l4a', T.env + 1.1, { dur: 0.35 });
tl.fromTo('#l4b', { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, T.env + 2.3);
cue('punch-main', T.env + 2.3);
tl.to(['#l4a', '#l4b'], { opacity: 0, duration: 0.15 }, T.reveal - 0.2);

// ---- reveal (the drop): the cards fly out of the envelope into a fan
cue('key', T.reveal);
tl.to('#pl-env', { autoAlpha: 0, duration: 0.5 }, T.reveal + 0.35);
D.fan.forEach((a, i) => {
  tl.set('#card' + i, { transformOrigin: D.origin }, T.reveal);
  tl.fromTo('#card' + i, { autoAlpha: 0, y: 420, scale: 0.35, rotation: 0 }, { autoAlpha: 1, y: 0, scale: D.fanScale, rotation: a, duration: 0.6, ease: 'back.out(1.3)', immediateRender: false }, T.reveal + 0.1 + i * 0.14);
});
show('#rev', T.reveal + 0.05, 0.01);
riseIn('#rev .gv-line', T.reveal + 0.15, { stagger: 0.2, dur: 0.35 });
riseIn('#rev .gv-sub2', T.reveal + 1.2, { dur: 0.35 });
hide('#rev', T.pick - 0.2, 0.2);

// ---- pick: the fan becomes a 2×2 grid, "4 colours. Pick yours."
cue('reveal', T.pick);
D.grid.forEach((g, i) => tl.to('#card' + i, { x: g.dx, y: g.dy, rotation: g.tilt, scale: D.scale, transformOrigin: '50% 50%', duration: 0.55, ease: 'power3.inOut' }, T.pick + i * 0.06));
show('#pick', T.pick + 0.05, 0.01);
riseIn('#pick .gv-line', T.pick + 0.1, { stagger: 0.3, dur: 0.35 });
hide('#pick', T.offer - 0.2, 0.2);

// ---- offer: the cards gather into a neat stack
D.stack.forEach((g, i) => tl.to('#card' + i, { x: g.dx, y: g.dy, rotation: g.rot, scale: 0.82, duration: 0.5, ease: 'power3.inOut' }, T.offer - 0.1 + (3 - i) * 0.05));
show('#offer', T.offer + 0.05, 0.01);
riseIn('#offer .gv-line', T.offer + 0.15, { stagger: 0.25, dur: 0.35 });
riseIn('#offer .gv-price, #offer .gv-sub2', T.offer + 1.1, { stagger: 0.2, dur: 0.35 });
hide('#offer', T.send - 0.2, 0.2);

// ---- send: back under the tree
// three cards drop away, the pink one lands among the presents under the tree (the loop's payoff)
tl.to(['#card1', '#card2', '#card3'], { y: '+=1300', rotation: '+=8', duration: 0.45, ease: 'power2.in', stagger: 0.04 }, T.send - 0.25);
tl.set(['#card1', '#card2', '#card3'], { autoAlpha: 0 }, T.send + 0.4);
tl.to('#card0', { x: D.under.dx, y: D.under.dy, rotation: D.under.rot, scale: D.under.scale, duration: 0.7, ease: 'power3.inOut' }, T.send - 0.2);
tl.to('#card0', { autoAlpha: 0, duration: 0.3 }, T.loop);
tl.fromTo('#pl-tree', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, immediateRender: false }, T.send - 0.25);
show('#band-splash', T.send - 0.25, 0.3); hide('#band', T.send - 0.1, 0.2);
cue('outro', T.send);
show('#send', T.send + 0.05, 0.01);
riseIn('#send .gv-line', T.send + 0.15, { stagger: 0.3, dur: 0.35 });

// ---- loop: the splash returns over the same tree (= frame 0)
hide('#send', T.loop, 0.25);
tl.set('#splash', { autoAlpha: 1 }, T.loop + 0.3);
tl.fromTo('#splash > *', { y: -60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out', stagger: 0.05, immediateRender: false }, T.loop + 0.3);
${logo.back(T.loop + 0.4)}
tl.set({}, {}, ${DURATION});
`;
  const cy0 = FAN.cy;
  const grid = [0, 1, 2, 3].map(i => ({ dx: GRID.xs[i % 2] - FAN.cx, dy: GRID.ys[Math.floor(i / 2)] - cy0, tilt: GRID.tilt[i] }));
  const stack = [0, 1, 2, 3].map(i => ({ dx: (i - 1.5) * 14, dy: 40 + (i - 1.5) * 26, rot: [-6, -2, 2, 5][i] }));
  const data = { T, fan: FAN.angles, origin: FAN.origin, fanScale: FAN.scale, grid, scale: GRID.scale, stack, under: { dx: 770 - FAN.cx, dy: 1500 - cy0, rot: -14, scale: 0.34 } };
  return {
    key, duration: DURATION, coverAt: 0.05, safe: SAFE,
    qaAt: [0.05, 1.5, T.p1 + 2.0, T.p2 + 2.8, T.p3 + 3.0, T.p1 + 0.6, T.env + 1.6, T.env + 3.2, T.reveal + 2.5, T.pick + 3.8, T.offer + 2.5, T.send + 2.0, DURATION - 0.05],
    html: composition({ key, title: 'Reel You can\'t surprise a puzzler (gift voucher)', duration: DURATION, frameHtml, css, data, script }),
  };
}
