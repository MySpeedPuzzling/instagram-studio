// Animated Story "The perfect gift for a puzzler doesn't exist… Wait, what?" (owner 2026-12-10: a Story that leads
// straight to the gift page; the owner adds the link sticker by hand). Frame 0 is the complete opening (the preview):
//   0.0–2.4   "The perfect gift / for a puzzler / doesn't exist." over the paper-cut tree from the Reel
//   2.4       "…Wait, what?" pops in; something rustles under the tree
//   3.6       (key cue = the music drop) the four voucher cards burst out from under the tree into a fan
//   3.9–6.0   "MySpeedPuzzling / gift vouchers", "4 colours, pick yours", "3, 6, 9 or 12 months of membership",
//             "From €18 for 3 months"; the cards float gently
//   to 11.0   hold (reading time), the price pulses once; y ~1420–1660 stays free for the link sticker
// Text only inside STICKER_STORY_SAFE (x 65–1015, y 190–1720).
import { GROUNDS, W, X0, frame, type Variant } from '../design/house.ts';
import { GIFT, type ReelGiftSpec } from '../posts/reel-gift.ts';
import { composition } from './kit.ts';
import type { Motion } from './render.ts';
import { CARD_AT, card, cardCss } from './reel-gift.ts';

export const DURATION = 11;
export const T = { wait: 2.4, rustle: 2.9, reveal: 3.6, head: 3.9, subs: 4.7, price: 5.8, pulse: 7.6, outro: 9.4 };
/** Where the link sticker goes (the owner's guide image draws this box). */
export const STICKER_BOX = { x0: 290, y0: 1440, x1: 790, y1: 1580 };
const CW = W - 2 * X0;
/** The fan after the reveal: card centres, tilt and scale. */
const FAN = { cx: W / 2, cy: 910, dx: 62, drop: 16, angles: [-9, -3, 3, 9], scale: 0.78 };

export function giftStoryMotion(v: Variant, s: ReelGiftSpec): Motion {
  const key = 'story-gift';
  const navy = GROUNDS.navy;
  const tree = s.plates.tree;
  const cards = [0, 1, 2, 3].map(i => `<div class="sg-c" id="sc${i}">${card(i, s, GIFT.months[i])}</div>`).join('');
  const body = `
  <div class="sg-tree" id="tree"><img src="${tree.src}" alt="" style="object-position:${tree.pos ?? '50% 50%'}"></div>
  ${cards}
  <div id="open">
    <p class="sg-line" style="top:470px">The perfect gift</p>
    <p class="sg-line" style="top:570px">for a puzzler</p>
    <p class="sg-line" style="top:670px">doesn't exist.</p>
  </div>
  <p class="sg-wait" id="wait" style="top:790px">…Wait, what?</p>
  <div id="after">
    <p class="sg-line" style="top:450px">MySpeedPuzzling</p>
    <p class="sg-line hot" style="top:546px">gift vouchers</p>
    <p class="sg-sub" style="top:1150px">4 colours, pick yours</p>
    <p class="sg-sub soft" style="top:1212px">3, 6, 9 or 12 months of membership</p>
    <p class="sg-price" id="price" style="top:1290px">From €${GIFT.eur[3]} for 3 months</p>
  </div>`;

  const css = cardCss(s) + `
.sg-tree { position: absolute; left: 0; top: 880px; width: ${W}px; height: 840px; overflow: hidden; background: ${navy.bg}; }
.sg-tree img { position: absolute; inset: -30px; width: calc(100% + 60px); height: calc(100% + 60px); object-fit: cover; }
.sg-tree::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 140px; z-index: 1; background: linear-gradient(${navy.bg}, rgba(34,42,56,0)); }
.sg-tree::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 200px; background: linear-gradient(rgba(34,42,56,0), ${navy.bg}); }
.sg-c { position: absolute; inset: 0; z-index: 3; visibility: hidden; transform-origin: ${CARD_AT.x}px ${CARD_AT.y}px; }
#open, #after { position: absolute; inset: 0; z-index: 4; }
#after > * { opacity: 0; }
.sg-line { position: absolute; left: ${X0}px; width: ${CW}px; margin: 0; text-align: center; font-size: 84px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: var(--g-ink); white-space: nowrap; }
.sg-line.hot { color: var(--g-hot); }
.sg-wait { position: absolute; left: ${X0}px; width: ${CW}px; margin: 0; z-index: 4; text-align: center; font-size: 96px; font-weight: 800; letter-spacing: -0.02em; color: var(--g-hot); white-space: nowrap; opacity: 0; transform: rotate(-4deg); }
.sg-sub { position: absolute; left: ${X0}px; width: ${CW}px; margin: 0; text-align: center; font-size: 46px; font-weight: 700; color: var(--g-ink); white-space: nowrap; }
.sg-sub.soft { font-weight: 600; color: var(--g-soft); }
.sg-price { position: absolute; left: ${X0}px; width: ${CW}px; margin: 0; text-align: center; font-size: 58px; font-weight: 800; color: var(--g-ink); white-space: nowrap; transform-origin: 50% 50%; }
`;

  const frameHtml = frame({ ground: 'navy', kind: 'story', kicker: 'Gift vouchers', device: v.device, src: '', rows: { headTop: 220 }, masthead: true, body });

  const fan = [0, 1, 2, 3].map(i => ({ dx: FAN.cx + (i - 1.5) * FAN.dx - CARD_AT.x, dy: FAN.cy + Math.abs(i - 1.5) * FAN.drop - CARD_AT.y, rot: FAN.angles[i] }));
  const script = `
const D = DATA, T = D.T, END = ${DURATION};
// something rustles under the tree while "Wait, what?" lands
tl.fromTo('#wait', { opacity: 0, scale: 1.3, rotation: -4 }, { opacity: 1, scale: 1, rotation: -4, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, T.wait);
cue('punch-main', T.wait);
tl.to('#tree img', { keyframes: Array.from({ length: 6 }, (_, i) => ({ rotation: i % 2 ? -1.2 : 1.2, x: i % 2 ? -10 : 10, duration: 0.075 })).concat([{ rotation: 0, x: 0, duration: 0.1 }]), transformOrigin: '50% 80%' }, T.rustle);
cue('rattle', T.rustle, { dur: 0.45 });

// the reveal: the opening leaves, the cards burst out from under the tree into a fan, the tree fades
cue('key', T.reveal);
tl.to(['#open > *', '#wait'], { y: -60, autoAlpha: 0, duration: 0.22, ease: 'power2.in', stagger: 0.03 }, T.reveal - 0.15);
tl.to('#tree', { autoAlpha: 0, duration: 0.5 }, T.reveal + 0.25);
D.fan.forEach((f, i) => {
  tl.fromTo('#sc' + i, { autoAlpha: 0, x: (i - 1.5) * 40, y: 1350 - D.cy, scale: 0.3, rotation: (i % 2 ? 1 : -1) * 20 },
    { autoAlpha: 1, x: f.dx, y: f.dy, scale: D.scale, rotation: f.rot, duration: 0.6, ease: 'back.out(1.4)', immediateRender: false }, T.reveal + 0.05 + i * 0.1);
});
// then they float, each on its own phase, until the end
D.fan.forEach((f, i) => tl.to('#sc' + i, { y: f.dy - 8, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: 5 }, T.reveal + 1.0 + i * 0.15));

riseIn('#after .sg-line', T.head, { stagger: 0.2, dur: 0.35 });
riseIn('#after .sg-sub', T.subs, { stagger: 0.35, dur: 0.35 });
riseIn('#price', T.price, { dur: 0.35 });
flash('#price', T.pulse);
cue('outro', T.outro);
tl.set({}, {}, END);
`;
  return {
    key, duration: DURATION, coverAt: 0.05, safe: { x0: 65, y0: 190, x1: 1015, y1: 1720 },
    qaAt: [0.05, 1.5, T.wait + 0.5, T.rustle + 0.3, T.reveal + 0.3, T.head + 0.8, T.price + 0.6, T.pulse + 0.05, DURATION - 0.1],
    html: composition({ key, title: 'Story The perfect gift for a puzzler (gift voucher)', duration: DURATION, frameHtml, css, data: { T, fan, scale: FAN.scale, cy: CARD_AT.y }, script }),
  };
}
