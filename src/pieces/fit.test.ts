import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DISC, fitAll, place, roomiestCut } from './fit.ts';
import { generateJigsaw, sampleOutline } from './jigsaw.ts';

const cell = 100, gap = 9;

test('a fitted disc keeps its gap to every edge of the piece', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const p = generateJigsaw({ cols: 3, rows: 3, width: 300, height: 300, seed }).pieces[4], [f] = fitAll([p], [DISC], 70, gap);
    const near = Math.min(...sampleOutline(p.outline, 40).map(([x, y]) => Math.hypot(x - f.x, y - f.y))) - f.px / 2;
    assert.ok(near >= gap - 0.5, `seed ${seed}: ${near.toFixed(1)} px`);
  }
});

test('small art stays at the centre of a plain square', () => {
  const f = place(generateJigsaw({ cols: 1, rows: 1, width: cell, height: cell }).pieces[0], DISC, 40, gap);
  assert.ok(Math.hypot(f.x - 50, f.y - 50) < 1);
});

test('the roomiest cut gives a column of icons at least as much room as the first cut', () => {
  const o = { cols: 1, rows: 5, width: cell, height: cell * 5, tabSize: 0.15 }, hulls = Array(5).fill(DISC);
  const best = roomiestCut(o, j => j.pieces, hulls, 70, gap).fits[0].px, first = fitAll(generateJigsaw({ ...o, seed: 1 }).pieces, hulls, 70, gap)[0].px;
  assert.ok(best >= first - 0.6);
});
