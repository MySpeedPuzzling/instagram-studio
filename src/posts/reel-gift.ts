// Data for the Reel "You can't surprise a puzzler" (gift vouchers, owner 2026-12-10: "funny, viral potential, what is
// better than finding puzzles under the tree? a MySpeedPuzzling voucher!"). Concept "the shake test": puzzlers guess
// every present by shaking it; the envelope with the voucher is the one that doesn't rattle.
//
// Product facts come from the app session (speedpuzzling.cz, 2026-12-10, gift vouchers live since that day): 3/6/9/12
// months, €18/30/45/60 (Kč on the Czech page), 12 months for the price of 10, all 4 colours (pink, purple, navy, teal)
// with every voucher, delivered by e-mail at once (works on 24 Dec), valid 3 years, web only, an account is needed to buy
// and to redeem. The colours have no meaning in the product: the puzzler types are our joke, never a product claim.
// Data: queries/gift-solved-count.sql (aggregate, private profiles and suspicious results excluded).
import { query } from '../data/db.ts';

export interface GiftPlate { src: string; pos?: string }
export interface ReelGiftSpec {
  /** Active puzzlers (a solve finished in the last 365 days) with 100+ different puzzles solved. */
  solved100: number;
  activePuzzlers: number;
  medianPuzzles: number;
  queriedAt: string;
  /** Paper-cut stills (AI, lab GV1): the tree scene, three presents and the envelope on deep navy. */
  plates: { tree: GiftPlate; coral: GiftPlate; sky: GiftPlate; white: GiftPlate; envelope: GiftPlate };
  /** The real voucher art: four card backgrounds (pink, purple, navy, teal), its two fonts and a QR to the gift page. */
  card: { bg: [string, string, string, string]; lazyDog: string; courier: string; qr: string };
}

export const GIFT = {
  url: 'myspeedpuzzling.com/en/gift-membership',
  months: [3, 6, 9, 12],
  eur: { 3: 18, 6: 30, 9: 45, 12: 60 } as Record<number, number>,
  /** Playful types per colour (owner 2026-12-10 picked the "habits" set): a joke, not a product feature. */
  types: ['Colour sorter', 'Night owl', 'Speed demon', 'Box collector'] as const,
  colours: ['pink', 'purple', 'navy', 'teal'] as const,
  /** A made-up code: real codes are redeemable (app session 2026-12-10). */
  fakeCode: 'SHAKE-TEST',
  fakeValid: '24.12.2029',
};

export function reelGiftData(o: { fresh: boolean }) {
  const q = query('gift-solved-count', { fresh: o.fresh });
  const r = q.rows[0];
  return {
    data: { solved100: Number(r.with_100_plus), activePuzzlers: Number(r.active_puzzlers), medianPuzzles: Number(r.median_puzzles), queriedAt: q.queried_at },
    facts: { 'gift-solved-count': q, product: { source: 'app session speedpuzzling.cz, 2026-12-10', ...GIFT } },
  };
}
