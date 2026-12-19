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

test('category order: a defined order, an ordinal column in natural order, else none; positions in the colour ramp from 0 to 1', async () => {
  const { categoryLevels, orderFrequencyRows, orderedPosition } = await import('../src/services/frequencies.js');
  assert.deepEqual(categoryLevels({ role: 'ordinal' }, [3, 1, '', 2, 10, 1]), ['1', '2', '3', '10']);
  assert.deepEqual(categoryLevels({ role: 'ordinal', levels: ['Low', 'Medium', 'High'] }, ['High', 'Low']), ['Low', 'Medium', 'High']);
  assert.equal(categoryLevels({ role: 'nominal' }, ['b', 'a']), null);
  const rows = [{ level: 'High', count: 8 }, { level: 'Low', count: 8 }, { level: 'Medium', count: 8 }];
  assert.deepEqual(orderFrequencyRows(rows, ['Low', 'Medium', 'High']).map((row) => row.level), ['Low', 'Medium', 'High']);
  assert.deepEqual([0, 1, 2].map((index) => orderedPosition(index, 3)), [0, 0.5, 1]);
  assert.equal(orderedPosition(0, 1), 1);
});
