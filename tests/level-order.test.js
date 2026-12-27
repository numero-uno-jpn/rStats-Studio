// The order of categories is that of the column, wherever it is moved (docs/UI_SPECIFICATION.ja.md §87).
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasCategoryOrder, mergedOrder } from '../src/services/data-definitions.js';
import { levelEntries } from '../src/generated/form-state.js';

test('mergedOrder: the moved categories change places among themselves, the others stay where they are', () => {
  assert.deepEqual(mergedOrder(['a', 'b', 'c'], ['c', 'a', 'b']), ['c', 'a', 'b']);
  // `x` is only in rows that are left out.
  assert.deepEqual(mergedOrder(['a', 'x', 'b', 'c'], ['c', 'a', 'b']), ['c', 'x', 'a', 'b']);
  // Another column with the same answers has categories this one lacks.
  assert.deepEqual(mergedOrder(['a', 'c'], ['c', 'b', 'a']), ['c', 'b', 'a']);
  assert.deepEqual(mergedOrder(['1', '2', '3'], [3, 1, 2]), ['3', '1', '2']);
});

test('hasCategoryOrder: the columns whose settings show an order', () => {
  assert.equal(hasCategoryOrder({ role: 'ordinal', type: 'integer' }), true);
  assert.equal(hasCategoryOrder({ role: 'nominal', type: 'text' }), true);
  assert.equal(hasCategoryOrder({ role: 'continuous', type: 'number' }), false);
  assert.equal(hasCategoryOrder({ role: 'id', type: 'text' }), false);
});

const metadata = { contractArguments: [{ id: 'options', options: [{ id: 'levels', type: 'level-list', typeParameters: { valuesFrom: 'g', meaning: 'ordered' } }] }] };
const entryOf = (variable, levels) => levelEntries(metadata, { columns: { x: 'values', g: 'values' } }, { values: { g: { column: 'g' } }, slots: {}, levels }, {
  variables: [{ id: 'g', name: 'g', ...variable }], rows: ['lo', 'mid', 'hi'].map((g) => ({ g })),
})[0];

test('the form shows the order of the column; an order of its own is from earlier work and is marked', () => {
  const column = { type: 'text', role: 'ordinal', levels: ['lo', 'mid', 'hi'] };
  const plain = entryOf(column, {});
  assert.deepEqual([plain.levels, plain.inColumns, plain.differs], [['lo', 'mid', 'hi'], ['g'], false]);
  assert.deepEqual(entryOf({ ...column, levels: ['hi', 'mid', 'lo'] }, {}).levels, ['hi', 'mid', 'lo']);
  assert.equal(entryOf(column, { g: ['lo', 'mid', 'hi'] }).differs, false);
  const own = entryOf(column, { g: ['hi', 'lo', 'mid'] });
  assert.deepEqual([own.levels, own.differs], [['hi', 'lo', 'mid'], true]);
});
