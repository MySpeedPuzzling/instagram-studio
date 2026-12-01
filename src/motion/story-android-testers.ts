// Animated Story "Android puzzlers, test our app" (owner 2026-12-02). Frame 0 is the complete still (the preview);
// the loop is seamless:
//   0.00–0.75  hold the finished card (14 pieces on the phone, the reader's piece lifted above its slot)
//   0.75–1.1   14 pieces shrink away: the phone shows dashed empty slots; the coral "you" piece keeps hovering
//   1.45–6.53  one piece drops in every 0.375 s (a tester joins), shuffled; the last one is the key cue (the drop)
//   +0.1 / +0.75 / +1.5 / +2.25 the "you" piece, "15+", "14" and the call to action pulse (beats at 80 BPM)
//   to 12.0    hold (reading time; the end equals frame 0)
import { type Variant } from '../design/house.ts';
import { ARRIVAL, androidTestersStory } from '../posts/story-android-testers.ts';
import { composition } from './kit.ts';
import type { Motion } from './render.ts';

export const DURATION = 12;

export function androidTestersStoryMotion(v: Variant): Motion {
  const key = 'story-android-testers';
  const frameHtml = androidTestersStory(v);
  const css = `<style>#at-n15, #at-n14 { transform-origin: 30% 60%; } #at-cta { transform-origin: 50% 50%; }</style>`;
  // Pieces stay fully opaque in flight (reviewers, 2 Dec: half-faded pieces over the dark slots looked muddy): they
  // shrink away and are hidden, then appear above the phone and drop in. The reader's piece ("you") bobs the whole
  // time, on whole cycles, so the last frame meets the first.
  const script = `
const ORDER = ${JSON.stringify(ARRIVAL)}, T_OUT = 0.75, T_IN = 1.45, STEP = 0.375, DROP = 0.5, END = ${DURATION};
tl.to('.at-pc', { scale: 0.3, transformOrigin: '50% 50%', duration: 0.28, ease: 'power2.in', stagger: 0.012 }, T_OUT);
tl.set('.at-pc', { visibility: 'hidden' }, T_OUT + 0.28 + 0.012 * ORDER.length);
cue('lift', T_OUT, { n: ORDER.length });
ORDER.forEach((p, k) => {
  const t0 = T_IN + k * STEP, rot = (k % 2 ? 1 : -1) * (10 + (k * 7) % 14);
  tl.set('#at-pc-' + p, { visibility: 'visible' }, t0);
  tl.fromTo('#at-pc-' + p, { y: -170, x: (k % 3 - 1) * 30, rotation: rot, scale: 1.06, transformOrigin: '50% 50%' },
    { y: 0, x: 0, rotation: 0, scale: 1, duration: DROP, ease: 'back.out(1.7)', immediateRender: false }, t0);
  cue(k === ORDER.length - 1 ? 'land-last' : 'land', t0 + DROP * 0.4, { i: k, sel: '#at-pc-' + p });
});
const last = T_IN + (ORDER.length - 1) * STEP + DROP * 0.4;
cue('key', last);
// the reader's piece: a gentle bob from the start of the motion (7 whole cycles), and a nudge when the others are in
const BOB = (END - T_OUT) / 7;
tl.to('#at-you', { y: -10, duration: BOB / 2, ease: 'sine.inOut', yoyo: true, repeat: 13 }, T_OUT);
tl.to('#at-you', { scale: 1.12, transformOrigin: '50% 50%', duration: 0.15, ease: 'power1.out' }, last + 0.1);
tl.to('#at-you', { scale: 1, duration: 0.5, ease: 'back.out(3)' }, last + 0.25);
cue('flash', last + 0.1, { sel: '#at-you' });
// on the beat grid of the drops (0.375 s = an eighth at 80 BPM): one, two and three beats after the last piece
flash('#at-n15', last + 0.75);
flash('#at-n14', last + 1.5);
tl.to('#at-cta', { scale: 1.03, duration: 0.12, ease: 'power1.out' }, last + 2.25);
tl.to('#at-cta', { scale: 1, duration: 0.45, ease: 'back.out(3)' }, last + 2.37);
cue('flash', last + 2.25, { sel: '#at-cta' });
cue('outro', last + 3.0);
tl.set({}, {}, END);
`;
  return {
    key, duration: DURATION, coverAt: 0.05,
    qaAt: [0.05, 1.3, 3.2, 6.0, 7.2, 9.0, DURATION - 0.1],
    html: composition({ key, title: 'Android testers Story', duration: DURATION, frameHtml, css, script }),
  };
}
