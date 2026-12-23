import test from 'node:test';
import assert from 'node:assert/strict';
import { computed, ref } from 'vue';
import { useDatasetEditing } from '../src/composables/useDatasetEditing.js';
import { isLive, loadCore } from '../src/services/transforms/derived-columns.js';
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
