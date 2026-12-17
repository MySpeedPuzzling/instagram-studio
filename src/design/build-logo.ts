// Builds the outlined logo for dark and colour grounds (owner decision 2026-10-14): the vector mark with a white
// outline around its silhouette, like assets/brand/email-logo.png, instead of a white disc behind it.
//
//   node src/design/build-logo.ts      # writes assets/brand/speedpuzzling-logo-outline.svg and …-santa-outline.svg
//
// The outline is a rounded dilation: the mark's alpha is blurred and thresholded (an feMorphology dilate gives
// square corners at this radius), flooded white and laid under the mark. The viewBox grows by the outline width
// so nothing is clipped. The Santa variant (December, owner 2026-12-17) draws the app icon's hat over the untouched mark
// and outlines both as one shape: speedpuzzling-logo-santa-outline.svg. Images reference the file with <img>, so no CSS filter ever lands on a slide.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../render/server.ts';

const SRC = join(ROOT, 'assets/brand/speedpuzzling-logo.svg');
export const OUTLINED_LOGO = join(ROOT, 'assets/brand/speedpuzzling-logo-outline.svg');
export const SANTA_LOGO = join(ROOT, 'assets/brand/speedpuzzling-logo-santa-outline.svg');

/**
 * The Santa hat of the iOS 1.1.1 icon, ported from the app repo (tools/store-assets/icon/build_icons.py, santa_hat()):
 * drawn on a 1024 tile that holds the mark 860.16 wide with its corner at (37.19, 128.03); `place` maps it onto the mark.
 */
const HAT_TOP = 135; // tile units the hat (with its stroke) rises above the mark's box, rounded up
export function santaHat(markWidth: number): { defs: string; body: string; rise: number } {
  const navy = '#2C3679', st = 22, fw = 64, k = markWidth / 860.16, px = 812, py = 180, pr = 40;
  const body = 'M 372 284 C 378 160 455 52 585 46 C 690 42 770 92 806 168 C 740 150 684 200 668 285 A 290 290 0 0 0 372 284 Z';
  const fur = 'M 383 278 A 290 290 0 0 1 655 278', line = 'fill="none" stroke-linejoin="round" stroke-linecap="round"';
  return {
    rise: HAT_TOP * k,
    defs: '<linearGradient id="msp-hat" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#FF4B55"/><stop offset="1" stop-color="#CF1533"/></linearGradient>',
    body: `<g transform="scale(${k.toFixed(5)}) translate(-37.19 -128.03) rotate(-4 519 518) translate(0 -16)">
  <path d="${body}" ${line} stroke="${navy}" stroke-width="${2 * st}"/><path d="${body}" fill="url(#msp-hat)"/>
  <path d="M 418 206 C 438 146 486 100 552 86" ${line} stroke="#fff" stroke-opacity=".5" stroke-width="15"/>
  <path d="M 707 197 C 694 162 664 138 626 126" ${line} stroke="${navy}" stroke-width="${st}"/>
  <path d="${fur}" ${line} stroke="${navy}" stroke-width="${fw + 2 * st}"/><path d="${fur}" ${line} stroke="#BFC3E3" stroke-width="${fw}"/>
  <path d="${fur}" ${line} stroke="#fff" stroke-width="${fw * 0.68}" transform="translate(0 ${-fw * 0.16})"/>
  <circle cx="${px}" cy="${py}" r="${pr + st}" fill="${navy}"/><circle cx="${px}" cy="${py}" r="${pr}" fill="#BFC3E3"/>
  <circle cx="${px - pr * 0.14}" cy="${py - pr * 0.14}" r="${pr * 0.8}" fill="#fff"/></g>`,
  };
}

/** Outline width as a share of the mark's width (email-logo.png: about 3.5 %). */
const OUTLINE = 0.034;

export function buildOutlinedLogo(o: { santa?: boolean } = {}): string {
  const svg = readFileSync(SRC, 'utf8');
  const vb = svg.match(/viewBox="([\d.\s-]+)"/)![1].trim().split(/\s+/).map(Number);
  const [x, y, w, h] = vb;
  const r = w * OUTLINE;
  const sigma = r / 1.55;          // the thresholded blur reaches ≈ 1.55 σ past a straight edge
  const pad = Math.ceil(r * 1.25);
  const hat = o.santa ? santaHat(w) : { defs: '', body: '', rise: 0 }, rise = Math.ceil(hat.rise);
  const filter = `<filter id="msp-outline" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
   <feGaussianBlur in="SourceAlpha" stdDeviation="${sigma.toFixed(1)}" result="b"/>
   <feComponentTransfer in="b" result="m"><feFuncA type="linear" slope="30" intercept="-1.5"/></feComponentTransfer>
   <feFlood flood-color="#ffffff" result="w"/>
   <feComposite in="w" in2="m" operator="in" result="o"/>
   <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;
  return svg
    .replace(/<!DOCTYPE[^>]*>\s*/, '')
    .replace(/<!-- Creator[^>]*-->\s*/, '')
    .replace(/width="[^"]*mm" height="[^"]*mm"/, `width="${((w + 2 * pad) / 100).toFixed(2)}" height="${((h + rise + 2 * pad) / 100).toFixed(2)}"`)
    .replace(/viewBox="[^"]*"/, `viewBox="${x - pad} ${y - pad - rise} ${w + 2 * pad} ${h + rise + 2 * pad}"`)
    .replace('</defs>', ` ${hat.defs}${filter}\n </defs>`)
    .replace('<g id="Layer_x0020_1">', '<g filter="url(#msp-outline)"><g id="Layer_x0020_1">')
    .replace(/<\/svg>\s*$/, `${hat.body}</g>\n</svg>\n`);
}

if (import.meta.main) {
  writeFileSync(OUTLINED_LOGO, buildOutlinedLogo());
  writeFileSync(SANTA_LOGO, buildOutlinedLogo({ santa: true }));
  console.log(`wrote ${[OUTLINED_LOGO, SANTA_LOGO].map(f => f.slice(ROOT.length + 1)).join(', ')}`);
}
