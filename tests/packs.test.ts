import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forPack, packs, startPack, points, highRoad } from '../src/lib/packs.ts';

const list = packs([
  ['Budget Package', 'Comfortable Travel', '4,999'],
  ['Standard Package', 'Quality Stay', '₹5999', ''],
  ['Premium Package', 'Premium Hotels', '7444', 'Recommended'],
  ['No price', '', ''],
  ['Budget Package', 'again', '1'],
]);

test('rows from the admin become packages with clean prices', () => {
  assert.deepEqual(
    list.map(p => [p.key, p.price, p.tag]),
    [
      ['budget-package', 4999, ''],
      ['standard-package', 5999, ''],
      ['premium-package', 7444, 'Recommended'],
    ],
  );
});

test('the chosen package wins, then Standard, then the first', () => {
  assert.equal(startPack(list, 'premium-package').price, 7444);
  assert.equal(startPack(list, 'wrong').key, 'standard-package');
  assert.equal(startPack(packs([['Gold', '', '10']])).key, 'gold');
  assert.equal(startPack([]), undefined);
});

test('a line for one package shows only there', () => {
  const lines = ['Driver', 'Standard Package: Quality stay', 'Premium Package: Spa hotel'];
  assert.deepEqual(forPack(lines, list[2], list), ['Driver', 'Spa hotel']);
  assert.deepEqual(forPack(lines, list[0], list), ['Driver']);
});

test('the sights of a place become points', () => {
  assert.deepEqual(points('The Ridge • Mall Road •'), ['The Ridge', 'Mall Road']);
  assert.deepEqual(points('Kufri\n\nChail'), ['Kufri', 'Chail']);
});

test('a road note is shown only for high routes', () => {
  assert.equal(highRoad({ name: 'Spiti Circuit', places: [] }), true);
  assert.equal(highRoad({ name: 'Jibhi', places: ['Jalori Pass'] }), true);
  assert.equal(highRoad({ name: 'Delhi Agra Amritsar', places: ['Taj Mahal'] }), false);
});
