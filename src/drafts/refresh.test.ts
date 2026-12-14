import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareWording } from './refresh.ts';

const old = ['Puzzled gave 4723 of you a type.', 'By country: Sweden Metronomes 22% vs 11%, Denmark Event Regulars 22% vs 13%, Canada Explorers 21% vs 15%.'];

test('small number moves and a re-sorted list pass', () => {
  const r = compareWording(old, ['Puzzled gave 4741 of you a type.', 'By country: Denmark Event Regulars 23% vs 13%, Sweden Metronomes 22% vs 11%, Canada Explorers 21% vs 15%.']);
  assert.deepEqual(r.problems, []);
  assert.equal(r.moved.length, 2);
});

test('a big jump, a new item or a lost item goes back to the owner', () => {
  assert.equal(compareWording(old, ['Puzzled gave 5723 of you a type.', old[1]]).ok, false);
  assert.equal(compareWording(old, [old[0], `${old[1]} France Marathoners 12% vs 9%.`]).ok, false);
  assert.equal(compareWording(old, [old[0], old[1].replace(', Canada Explorers 21% vs 15%', '')]).ok, false);
  assert.equal(compareWording(old, [old[0], old[1].replace('Metronomes', 'Explorers')]).ok, false);
});

test('numbers with a narrow space are one number', () => {
  assert.equal(compareWording(['12 450 puzzles'], ['12 460 puzzles']).ok, true);
  assert.equal(compareWording(['12 450 puzzles'], ['14 450 puzzles']).ok, false);
});
