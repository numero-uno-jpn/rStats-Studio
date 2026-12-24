import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { readFileSync } from 'node:fs';
import { bindings } from '../src/generated/bindings/index.js';
import { exampleFormState } from '../src/generated/examples.js';
import { overloadKey, resolveCall } from '../src/generated/form-state.js';
import { columnFieldMessages, format, functionMetadata } from '../src/generated/run.js';
import { builtinDatasets } from '../src/data/analysis-presets.js';
import { presetDatasetToData, presetDatasets } from '../src/data/preset-datasets/index.js';
import { columnPickerTexts } from '../src/i18n/column-picker.js';
import { COLUMN_KINDS, columnCandidates, columnCountProblem, columnLimits } from '../src/services/column-candidates.js';
import { loadRStats } from '../src/services/rstats.js';
import { runOpened, variable } from './helpers/wizard-harness.js';

// The fields that take several columns (`columnKinds` of the generated bindings): what they offer, how many columns they
// need, the order and the missing values. Expected values: R 4.5.2 (stats, psych, PMCMRplus).
const manifests = {};
const manifest = (area) => (manifests[area] ??= JSON.parse(readFileSync(new URL(`../node_modules/@numero-uno-jpn/rstats-ui/metadata/${area}.json`, import.meta.url), 'utf8')));
const overloads = bindings.flatMap((binding) => binding.overloads.map((overload) => ({ binding, overload, name: `${binding.fn} ${overloadKey(overload)}` })));
const near = (actual, expected, tolerance = 1e-6) => {
  assert.equal(actual.length, expected.length, JSON.stringify(actual));
  expected.forEach((value, i) => assert.ok(Math.abs(actual[i] - value) <= tolerance * Math.max(1, Math.abs(value)), `${actual[i]} is not ${value}`));
};
const run = async (fn, columns, rows, { values, key = 'sig-01', type = 'number' } = {}) => {
  const variables = Object.keys(rows[0]).map((name) => variable(name, type, 'continuous'));
  return (await runOpened({ section: 'rs:' + fn, key, example: { columns, values } }, { rows, variables })).values;
};

test('every field of several columns says what to choose, and in what order where it counts', () => {
  for (const { overload, name } of overloads) {
    const fields = Object.entries(overload.columns ?? {}).filter(([, kind]) => ['matrix', 'names', 'frame'].includes(kind)).map(([path]) => path);
    assert.deepEqual(Object.keys(overload.columnKinds ?? {}).sort(), fields.sort(), name);
    const specs = [...Object.values(overload.columnKinds ?? {}), ...Object.values(overload.formula?.slots ?? {}).filter((slot) => slot.multiple).map((slot) => ({ kind: slot.kind ?? 'predictors', order: slot.order }))];
    for (const spec of specs) {
      assert.ok(COLUMN_KINDS[spec.kind] && columnPickerTexts['kind.' + spec.kind], `${name}: ${spec.kind}`);
      assert.ok(!spec.order || columnPickerTexts['order.' + spec.order], `${name}: ${spec.order}`);
      assert.ok(!spec.missing || ['leaveOut', 'stop'].includes(spec.missing), `${name}: ${spec.missing}`);
    }
  }
});

test('the columns of the examples are among the candidates, and their number is right', () => {
  let checked = 0;
  for (const { overload, name } of overloads) {
    const { data, columns } = overload.example ?? {};
    const dataset = data?.dataset ? presetDatasetToData(presetDatasets[data.dataset]) : data?.builtin ? builtinDatasets[data.builtin]() : null;
    if (!dataset) continue;
    for (const [path, spec] of Object.entries(overload.columnKinds ?? {})) {
      if (!columns?.[path]) continue;
      const names = columnCandidates(dataset, spec.kind).candidates.map((item) => item.name);
      for (const column of [columns[path]].flat()) assert.ok(names.includes(column), `${name} ${path}: ${column} is not offered`);
      assert.equal(columnCountProblem([columns[path]].flat().length, columnLimits(spec, dataset)), null, `${name} ${path}`);
      checked += 1;
    }
  }
  assert.ok(checked > 40, String(checked));
});

test('too few columns and empty cells of a table stop before rStats.js, in the words of the field', () => {
  const messages = (fn, columns, rows, locale = 'ja') => {
    const { binding, overload } = overloads.find((item) => item.binding.fn === fn && item.overload.columnKinds);
    const definition = resolveUiDefinition(manifest(binding.area), fn, overload.id);
    const dataset = { rows, variables: Object.keys(rows[0]).map((name) => variable(name, 'integer', 'continuous')) };
    const state = exampleFormState({ definition, overload, example: { columns }, variables: dataset.variables });
    return columnFieldMessages({ definition, overload, state, dataset, locale });
  };
  const rows = [{ a: 9, b: 2, c: 1 }, { a: 3, b: 8, c: 1 }];
  assert.match(messages('cronbachAlpha', { x: ['a'] }, rows)[0], /あと 1 列選んでください/);
  assert.deepEqual(messages('cronbachAlpha', { x: ['a', 'b'] }, rows), []);
  assert.match(messages('oddsRatio', { table: ['a', 'b', 'c'] }, rows)[0], /1 列外してください/);
  assert.match(messages('oddsRatio', { table: ['a', 'b'] }, [rows[0], { ...rows[1], b: null }])[0], /空欄のある行が 1 行/);
  // A square table: as many columns as rows.
  assert.match(messages('cmdscale', { input: ['a', 'b'] }, [...rows, rows[0]])[0], /あと 1 列/);
});

test('rows with a missing value are left out where the function takes none, and the result says so', async () => {
  const rows = [[1, 2, 2], [2, 3, 3], [3, 3, 4], [4, 5, 4], [2, 2, 1], [null, 4, 3], [5, 5, 4]].map(([a, b, c]) => ({ a, b, c }));
  near([(await run('cronbachAlpha', { x: ['a', 'b', 'c'] }, rows)).rawAlpha], [0.935412026726]);
  // A blank in a column that was not chosen leaves nothing out.
  const { binding, overload } = overloads.find((item) => item.binding.fn === 'cronbachAlpha');
  const data = manifest(binding.area);
  const definition = resolveUiDefinition(data, binding.fn, overload.id);
  const variables = ['a', 'b', 'c'].map((name) => variable(name, 'integer', 'continuous'));
  const leftOut = (x) => resolveCall({ definition, overload, overloadMetadata: functionMetadata(data, binding.fn).overloads[0], state: exampleFormState({ definition, overload, example: { columns: { x } }, variables }), dataset: { rows, variables } }).leftOut;
  assert.deepEqual([leftOut(['a', 'b']), leftOut(['b', 'c'])], [1, 0]);

  const api = await loadRStats();
  const values = await run('cronbachAlpha', { x: ['a', 'b', 'c'] }, rows);
  assert.match(format({ values, leftOut: 1, rowCount: 7 }, 'ja', { api, options: {} }), /欠測のある 1 行を除いて計算しました \(全 7 行\)/);
  assert.doesNotMatch(format({ values, leftOut: 0, rowCount: 7 }, 'ja', { api, options: {} }), /欠測/);
});

const D = { low: [3, 5, 2, 6, 4, 5, 3, 4], ctrl: [1, 4, 2, 3, 2, 3, 1, 2], high: [6, 8, 5, 9, 7, 6, 8, 7] };
const wide = D.low.map((_, i) => ({ low: D.low[i], ctrl: D.ctrl[i], high: D.high[i] }));

test('the order of the columns: the control first, and the columns numbered from 0', async () => {
  const p = (value) => { const list = []; const visit = (item) => { if (typeof item === 'number') list.push(item); else if (item && typeof item === 'object') Object.values(item).forEach(visit); }; visit(value.pValue ?? value.pValues); return list.filter(Number.isFinite); };
  near(p(await run('frdManyOneNemenyiTest', { y: ['ctrl', 'low', 'high'] }, wide)), [0.142318085778, 0.000211270511], 1e-5);
  near(p(await run('frdManyOneNemenyiTest', { y: ['low', 'ctrl', 'high'] }, wide)), [0.142318085778, 0.061858375466], 1e-5);
  near([await run('partialR', { x: ['low', 'high', 'ctrl'] }, wide, { values: { i: 0, j: 1 } })].flat(), [0.676752968184]);
});

test('spectra: a column is a series, the rows are the time points', async () => {
  const rows = Array.from({ length: 24 }, (_, i) => ({ a: ((i * 7) % 5) + (i % 3), b: (i * 3) % 7 }));
  const values = await run('specPgram', { x: ['a', 'b'] }, rows, { values: { 'options.spans': [3, 3], 'options.taper': 0.1, 'options.detrend': true } });
  const [a, b] = values.spec.length === 2 ? values.spec : [0, 1].map((k) => values.spec.map((row) => row[k]));
  near([...a].slice(0, 3), [0.396224534343, 0.400485272322, 0.807685653815]);
  near([...b].slice(0, 3), [1.168139304, 2.63625253381, 3.66519489998]);
});
