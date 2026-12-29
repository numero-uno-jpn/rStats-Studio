import test from 'node:test';
import assert from 'node:assert/strict';
import { computed, ref } from 'vue';
import { useDatasetEditing } from '../src/composables/useDatasetEditing.js';
import { computeDerived, isLive, loadCore, loadedCore } from '../src/services/transforms/derived-columns.js';
import { FILL_METHODS } from '../src/services/transforms/operations.js';
import { mergeWorksheetRows } from '../src/services/worksheet-sync.js';
import { transformText, TRANSFORM_TEXTS } from '../src/i18n/data-transform.js';

await loadCore();
function setup(extra = []) {
  const dataset = ref({
    id: 'd', name: 'd', revision: 1,
    variables: [{ id: 'a', name: 'a', label: 'a', type: 'number', role: 'continuous' }, { id: 'g', name: 'g', label: 'g', type: 'text', role: 'nominal' }, ...extra],
    rows: [10, 20, 30].map((a, i) => ({ __rowId: 'r' + i, a, g: 'xyz'[i] })),
  });
  const editing = useDatasetEditing({
    dataset, markBlocksStale: () => ({ affectedIds: [], affected: [] }), notebookCopy: ref({}), scheduleRecalculation() {}, section: ref('data'),
    selectedVariable: computed(() => dataset.value.variables[0]), selectedVariableId: ref(''), t: (key) => key, worksheetRef: ref(null), locale: ref('en'),
  });
  const column = (name) => dataset.value.rows.map((row) => row[name]);
  const variable = (name) => dataset.value.variables.find((item) => item.name === name);
  const setValue = (index, value) => editing.commitDatasetChange({ ...dataset.value, rows: dataset.value.rows.map((row, i) => (i === index ? { ...row, a: value } : row)) });
  return { dataset, editing, column, variable, setValue };
}
const expression = (text, sources = ['a']) => ({ op: 'expression', sources, params: { expression: text } });

test('a column made from others stands to the right of its source and follows it, through other such columns too', () => {
  const { dataset, editing, column, variable, setValue } = setup();
  editing.createDerivedColumns([{ name: 'double', recipe: expression('a * 2') }]);
  assert.deepEqual(dataset.value.variables.map(({ name }) => name), ['a', 'double', 'g']);
  editing.createDerivedColumns([{ name: 'cls', recipe: { op: 'cut', sources: [variable('double').id], params: { breaks: [40], labels: ['low', 'high'], closed: 'left' } } }]);
  assert.deepEqual(column('cls'), ['low', 'high', 'high']);
  setValue(1, 1);
  assert.deepEqual([column('double'), column('cls')], [[20, 2, 60], ['low', 'low', 'high']]);
});

test('a new name of the source goes into the expression; without the source the values stay', () => {
  const { dataset, editing, column, variable } = setup();
  editing.createDerivedColumns([{ name: 'double', recipe: expression('a * 2') }]);
  editing.updateVariableName('my a');
  assert.equal(variable('double').derivedFrom.params.expression, 'my a * 2');
  assert.deepEqual(column('double'), [20, 40, 60]);
  editing.commitDatasetChange({ ...dataset.value, variables: dataset.value.variables.filter((item) => item.id !== 'a'), rows: dataset.value.rows });
  assert.equal(isLive(variable('double')), false);
  assert.deepEqual(variable('double').derivedFrom.sourceNames, ['my a']);
  assert.deepEqual(column('double'), [20, 40, 60]);
});

test('a new name of the column goes into the row filter, and back with undo', () => {
  const { dataset, editing } = setup();
  const filter = () => dataset.value.rowFilter?.expression;
  editing.commitDatasetChange({ ...dataset.value, rowFilter: { expression: 'a > 10 & g != "a"' } });
  editing.updateVariableName('my a');
  assert.equal(filter(), 'my a > 10 & g != "a"');
  editing.undoDatasetEdit();
  assert.deepEqual([filter(), dataset.value.variables[0].name], ['a > 10 & g != "a"', 'a']);
});

test('changing how a column is made; fixing it; no circles; no name twice', () => {
  const { editing, column, variable, setValue } = setup();
  editing.createDerivedColumns([{ name: 'b', recipe: expression('a * 2') }]);
  const { id } = variable('b');
  assert.equal(editing.updateDerivedColumn(id, { name: 'b', recipe: expression('b', [id]) }), null);
  assert.equal(editing.createDerivedColumns([{ name: 'g', recipe: expression('a') }]), null);
  editing.updateDerivedColumn(id, { name: 'c', recipe: expression('a * 3') });
  assert.deepEqual(column('c'), [30, 60, 90]);
  assert.equal(variable('c').id, id);
  editing.fixDerivedColumn(id);
  setValue(0, 1);
  assert.deepEqual(column('c'), [30, 60, 90]);
});

test('the grid never writes into such a column; old { expression } columns stay as they are', () => {
  const { dataset, editing, column, setValue } = setup([{ id: 'o', name: 'old', type: 'number', role: 'continuous', derivedFrom: { expression: 'a * 2' } }]);
  editing.createDerivedColumns([{ name: 'b', recipe: expression('a * 2') }]);
  setValue(0, 5);
  assert.deepEqual([column('b')[0], column('old')[0]], [10, undefined]);
  const names = dataset.value.variables.map(({ name }) => name);
  const grid = dataset.value.rows.map((row) => [row.__rowId, ...names.map((name) => (name === 'b' ? 999 : row[name] ?? ''))]);
  assert.equal(mergeWorksheetRows(grid, dataset.value.variables, dataset.value.rows)[0].b, 10);
});

test('a word among the numbers of an expression makes that row missing; it does not end the calculation', () => {
  const { dataset, editing, column, variable } = setup();
  editing.createDerivedColumns([{ name: 'n', recipe: expression('as.numeric(a) + 1') }]);
  editing.commitDatasetChange({ ...dataset.value, rows: dataset.value.rows.map((row, i) => (i ? row : { ...row, a: 'word' })) });
  assert.equal(isLive(variable('n')), true);
  assert.deepEqual(column('n'), [null, 21, 31]);
});

test('the words are there in eight languages, with the same places to fill', () => {
  const places = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  for (const [key, texts] of Object.entries(TRANSFORM_TEXTS)) {
    assert.equal(texts.length, 8, key);
    assert.ok(texts.every(Boolean), key);
    assert.equal(new Set(texts.map(places)).size, 1, key);
  }
  assert.throws(() => transformText('en')('no such key'));
});

const mpg = [21, 21, 22.8, 21.4, 18.7, 18.1, 14.3, 24.4, 22.8, 19.2, 17.8, 16.4, 17.3, 15.2, 10.4, 10.4, 14.7, 32.4, 30.4, 33.9, 21.5, 15.5, 15.2, 13.3, 19.2, 27.3, 26, 30.4, 15.8, 19.7, 15, 21.4];
const made = (values, op, params, more = {}) => computeDerived({ op, sources: ['x'], params }, {
  variables: [{ id: 'x', name: 'x', type: 'number', role: 'continuous', ...more }], rows: values.map((x) => ({ x })),
}, loadedCore());
const close = (actual, expected, tolerance = 1e-6) => assert.ok(actual.length === expected.length && actual.every((value, i) => Math.abs(value - expected[i]) <= tolerance), `${actual} ≠ ${expected}`);
const refuses = (code, run) => assert.throws(run, { code });

test('Box–Cox and Yeo–Johnson choose the power of R (car::powerTransform, yjPower)', () => {
  const boxCox = made([null, ...mpg], 'number', { fn: 'boxCox' });
  close([boxCox.power.lambda], [0.02956537]);
  assert.equal(boxCox.values[0], null);
  const johnson = made(mpg, 'number', { fn: 'yeoJohnson' });
  close([johnson.power.lambda], [-0.02122691]);
  close(johnson.values.slice(0, 3), [2.991818, 2.991818, 3.065405]);
  const signed = made([-3.2, -1.1, 0, 0.4, 1.9, 2.5, 4.8, 9.7, 15.2], 'number', { fn: 'yeoJohnson' });
  close([signed.power.lambda], [0.6065403]);
  close(signed.values.slice(0, 3), [-4.583612, -1.300287, 0], 5e-6);
  refuses('notPositive', () => made([0, 1, 2], 'number', { fn: 'boxCox' }));
  refuses('sameValues', () => made([3, 3, null], 'number', { fn: 'yeoJohnson' }));
});

test('missing values filled in: only those, by each method', () => {
  const gaps = [null, 1, null, 4, 9, null, null, 20, null];
  const known = (values) => values.filter((_, i) => gaps[i] !== null);
  for (const method of FILL_METHODS) {
    const { values, filled } = made(gaps, 'fill', { method });
    assert.deepEqual(known(values), known(gaps), method);
    assert.deepEqual([filled.count, filled.total, values.includes(null)], [5, 9, false], method);
  }
  // R: imputeTS::na_kalman; zoo::na.approx(rule = 2) stays level at the ends.
  close(made(gaps, 'fill', { method: 'kalman' }).values, [1, 1, 1.815281, 4, 9, 12.878127, 16.502501, 20, 23.535928], 1e-5);
  close(made(gaps, 'fill', { method: 'linear' }).values, [1, 1, 2.5, 4, 9, 9 + 11 / 3, 9 + 22 / 3, 20, 20]);
  assert.equal(made(gaps, 'fill', { method: 'linear' }).filled.outside, 0);
  assert.ok(made(gaps, 'fill', { method: 'spline' }).filled.outside > 0);
  close(made(gaps, 'fill', { method: 'mean' }).values.slice(0, 2), [8.5, 1]);
  close(made(gaps, 'fill', { method: 'median' }).values.slice(0, 2), [6.5, 1]);
  assert.deepEqual([made([2, 1, 2, 1, null], 'fill', { method: 'mode' })].map(({ values, filled }) => [values[4], filled.tied]), [[1, true]]);
  refuses('fewValues', () => made([null, null], 'fill', { method: 'mean' }));
  refuses('fewValues', () => made([1, null, 2], 'fill', { method: 'kalman' }));
});

test('a column of categories is filled with the most frequent one and keeps its order; user-defined missing values count as missing', () => {
  const { values, levels, role } = made(['low', 'high', 'high', '', null], 'fill', { method: 'mode' }, { type: 'text', role: 'ordinal', levels: ['low', 'high'] });
  assert.deepEqual([values, levels, role], [['low', 'high', 'high', 'high', 'high'], ['low', 'high'], 'ordinal']);
  assert.deepEqual(made([1, 3, -99], 'fill', { method: 'mean' }, { missingCodes: ['-99'] }).values, [1, 3, 2]);
});

test('a filled column follows its source', () => {
  const { editing, column, setValue } = setup();
  setValue(1, null);
  editing.createDerivedColumns([{ name: 'whole', recipe: { op: 'fill', sources: ['a'], params: { method: 'mean' } } }]);
  assert.deepEqual(column('whole'), [10, 20, 30]);
  setValue(2, 50);
  assert.deepEqual(column('whole'), [10, 30, 50]);
});

test('a result too large to be written is missing, and counted among the values lost', () => {
  const data = { variables: [{ id: 'a', name: 'a', label: 'a', type: 'number', role: 'continuous' }], rows: [1, 1e308, -1e308].map((a, i) => ({ __rowId: 'r' + i, a })) };
  for (const text of ['a * 10', 'a / 0.1', 'a + a + a']) {
    const made = computeDerived(expression(text), data, loadedCore());
    assert.deepEqual([made.values.slice(1), made.lost.count], [[null, null], 2], text);
    assert.ok(Number.isFinite(made.values[0]), text);
  }
});

test('data brought back as they were kept have the values of then; the next change calculates them again', () => {
  const { dataset, editing, column, setValue } = setup();
  editing.createDerivedColumns([{ name: 'double', recipe: expression('a * 2') }]);
  // As another version of the engine had calculated them.
  const kept = { ...dataset.value, rows: dataset.value.rows.map((row) => ({ ...row, double: row.double + 0.001 })) };
  editing.commitDatasetChange(kept, { asKept: true });
  assert.deepEqual(column('double'), [20.001, 40.001, 60.001]);
  setValue(0, 11);
  assert.deepEqual(column('double'), [22, 40, 60]);
});
