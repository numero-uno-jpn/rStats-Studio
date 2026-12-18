import test from 'node:test';
import assert from 'node:assert/strict';
import { boxplotStats } from '@numero-uno-jpn/rstats/descriptive';
import { NOTABLE_LIMIT, notableValues } from '../src/services/notable-values.js';

const rows = (values) => values.map((value, index) => ({ __rowId: 'r' + index, x: value }));

test('missing cells: blank values and the missing codes of the definitions', () => {
  const variable = { id: 'x', name: 'x', type: 'number', role: 'continuous', missingCodes: [-99] };
  const found = notableValues(variable, rows([1, null, '', -99, 5]), boxplotStats);
  assert.deepEqual(found.missing.map((item) => item.index), [1, 2, 3]);
  assert.equal(found.missingCount, 3);
  assert.deepEqual(found.min.map((item) => item.rowId), ['r0'], 'a missing code is not the smallest value');
  assert.deepEqual(found.max.map((item) => item.rowId), ['r4']);
});

test('outliers are the values rStats.js boxplotStats puts in `out`, with their rows', () => {
  const variable = { id: 'x', name: 'x', type: 'number', role: 'continuous' };
  const values = [1, 2, 3, 4, 5, 100, -50, 3, 4, 100];
  const found = notableValues(variable, rows(values), boxplotStats);
  assert.deepEqual(new Set(boxplotStats(values).out), new Set([100, -50]));
  assert.deepEqual(found.outliers.map((item) => item.index), [5, 6, 9]);
  assert.equal(found.outlierCount, 3);
  assert.deepEqual(found.max.map((item) => item.index), [5, 9], 'every row with the largest value');
  assert.equal(found.maxCount, 2);
  const repeated = notableValues(variable, rows(Array.from({ length: 12 }, () => 7)), boxplotStats);
  assert.deepEqual([repeated.minCount, repeated.min.length], [12, NOTABLE_LIMIT], 'the count is complete, the list is cut');
});

test('a text column lists missing cells only; long lists are cut but counted', () => {
  const text = { id: 'x', name: 'x', type: 'text', role: 'nominal' };
  const found = notableValues(text, rows(['a', null, 'b']), boxplotStats);
  assert.deepEqual(found.missing.map((item) => item.index), [1]);
  assert.deepEqual([found.min, found.max, found.outliers], [[], [], []]);
  const many = notableValues({ ...text }, rows(Array.from({ length: NOTABLE_LIMIT + 5 }, () => null)));
  assert.equal(many.missing.length, NOTABLE_LIMIT);
  assert.equal(many.missingCount, NOTABLE_LIMIT + 5);
});
