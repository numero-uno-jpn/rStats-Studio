import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFrequencyTable } from '../src/services/frequencies.js';

test('counts categories, preserves first-seen order for ties, and excludes missing values from percentages', () => {
  const result = buildFrequencyTable(['A', 'B', 'A', null, '', 'C', 'B']);
  assert.equal(result.n, 5);
  assert.equal(result.missing, 2);
  assert.deepEqual(result.rows, [
    { level: 'A', count: 2, percent: 40 },
    { level: 'B', count: 2, percent: 40 },
    { level: 'C', count: 1, percent: 20 },
  ]);
});

test('returns an empty table safely when every value is missing', () => {
  assert.deepEqual(buildFrequencyTable([null, '', undefined]), { n: 0, missing: 3, rows: [] });
});
