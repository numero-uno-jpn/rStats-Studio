import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { invokeUiFunction } from '@numero-uno-jpn/rstats-ui';
import { formDefinition } from '../src/generated/definition.js';
import { bindings } from '../src/generated/bindings/index.js';
import { exampleFormState, generatedPresets, modelFunction, modelPreset } from '../src/generated/examples.js';
import { overloadKey, resolveCall } from '../src/generated/form-state.js';
import { entryPointOf, functionMetadata, notebookModels } from '../src/generated/run.js';
import { applyPresetColumns, builtinDatasets } from '../src/data/analysis-presets.js';
import { presetDatasetToData, presetDatasets } from '../src/data/preset-datasets/index.js';
import { sampleDataset } from './helpers/sample-data.js';

// An empty cell must not change what a generated analysis does with the other rows. For every function that takes columns of
// one row together (several columns, or a matrix), and for its optional columns the example does not use (weights, offset,
// …), one cell is emptied: the call must fail with a message, show the gap (NaN), or give the result without that row.
const manifests = {};
const manifest = (area) => (manifests[area] ??= JSON.parse(readFileSync(new URL(`../node_modules/@numero-uno-jpn/rstats-ui/metadata/${area}.json`, import.meta.url), 'utf8')));
const api = (entry) => import('@numero-uno-jpn/rstats/' + entry);
const exampleData = async (data) => (data.sample ? sampleDataset(data.sample) : data.builtin ? builtinDatasets[data.builtin]() : presetDatasetToData(presetDatasets[data.dataset]));
const isValueKind = (kind) => ['values', 'matrix'].includes(kind);

/** What a call is given and returns: { value, resolved }. */
async function call({ binding, overload, example }, dataset, { records = null, change = (state) => state } = {}) {
  const modelCards = {};
  const cards = records ?? await modelRecords(example, dataset);
  for (const { path, id } of cards) (modelCards[path] ??= []).push(id);
  const data = manifest(binding.area);
  const metadata = functionMetadata(data, binding.fn);
  const definition = formDefinition(data, binding.fn, overload.id);
  const overloadMetadata = metadata.overloads.find((item) => item.id === overload.id);
  const state = change(exampleFormState({ definition, overload, example, variables: dataset.variables, modelCards }));
  const resolved = resolveCall({ definition, overloadMetadata, overload, state, dataset, models: notebookModels(cards) });
  const outcome = invokeUiFunction((await api(entryPointOf(metadata)))[binding.fn], definition, resolved.values, resolved.context);
  if (!outcome.ok) throw new Error('not accepted');
  return { value: outcome.value, resolved };
}
async function modelRecords(example, dataset) {
  const records = [];
  for (const [path, names] of Object.entries(example.models ?? {})) {
    for (const wanted of [names].flat()) {
      const fn = modelFunction(wanted);
      const { value } = await call(modelPreset(example, path, wanted).generated, dataset);
      records.push({ path, id: `card-${path}-${records.length}`, section: 'rs:' + fn, result: { values: value }, dependencies: { columnIds: [] } });
    }
  }
  return records;
}

// The numbers of a result, without the record of the rows used and of the settings given (options).
const BOOKKEEPING = /^(options|rows|usedRows|omitted|naAction|inputRowCount|nInput|nMissing|nOmitted|dataUsage|formulaInfo|call|data|index|missing)$/i;
function numbers(value, path = '', found = new Map(), seen = new Set()) {
  if (typeof value === 'number') found.set(path, value);
  else if (value && typeof value === 'object' && !seen.has(value) && found.size < 4000) {
    seen.add(value);
    for (const [key, item] of ArrayBuffer.isView(value) ? Array.from(value).entries() : Object.entries(value)) if (!BOOKKEEPING.test(key)) numbers(item, `${path}.${key}`, found, seen);
  }
  return found;
}
const closeTo = (a, b) => Object.is(a, b) || Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
/** Whether `gap` is the result of the complete rows, as it is or with NaN where the empty cell stands. */
function agrees(gap, complete) {
  const [a, b] = [numbers(gap), numbers(complete)];
  if ([...a.values()].some(Number.isNaN) && ![...b.values()].some(Number.isNaN)) return true;
  return a.size === b.size && [...a].every(([path, value]) => b.has(path) && closeTo(value, b.get(path)));
}

// Functions for which leaving out the row is not the right answer to compare with, and why.
// clmm takes about 5 s a call; clm, without random effects, reads its columns the same way. sample draws at random.
const SKIPPED = new Set(['clmm', 'sample']);
const samples = 'two independent samples: the value beside the empty cell belongs to the other sample';
const study = 'a study without its numbers stays listed, without an estimate';
const OTHER_MEANING = {
  ansariTest: samples, brunnerMunzelTest: samples, hedgesG: samples, moodTest: samples, tTest: samples, zTest: samples,
  metamean: study, metaprop: study, metapropGlmm: study, metarate: study,
  dist: 'the distance is taken over the other columns, as in R', omega: 'correlations of the pairs there are, as in psych',
  ICC: 'a mixed model takes the ratings there are', qcc: 'a subgroup is the mean of the values there are',
  kmeans: 'random starting points', timeROC: 'the places of the rows kept', multiclassRoc: 'the predictor itself is listed with the gap',
  netposet: 'a treatment without a score is above none', propTrendTest: 'the group without a score counts in the common proportion, as in R',
};

test('an empty cell changes nothing for the other rows: every function of several columns, also in its optional columns', { timeout: 300000 }, async (t) => {
  const { warn } = console;
  console.warn = () => {};
  t.after(() => { console.warn = warn; });
  const problems = [];
  let compared = 0;
  let offline = false;
  for (const binding of bindings.filter(({ fn }) => !SKIPPED.has(fn))) {
    for (const preset of generatedPresets('rs:' + binding.fn)) {
      const { overload, example } = preset.generated;
      const paths = Object.entries(overload.columns ?? {}).filter(([, kind]) => isValueKind(kind));
      const together = paths.length + (overload.formula || Object.keys(overload.models ?? {}).length ? 1 : 0);
      if (!preset.data || (together < 2 && !paths.some(([, kind]) => kind === 'matrix'))) continue;
      const name = `${binding.fn} ${overloadKey(overload)}`;
      let dataset;
      try { dataset = applyPresetColumns(preset, await exampleData(preset.data)); } catch { offline = true; continue; }
      const generated = { ...preset.generated, binding };
      const optional = paths.filter(([path]) => !example.columns?.[path]);
      const used = paths.flatMap(([path]) => [example.columns?.[path] ?? []].flat());
      const extra = [['added numbers', 'number', (i) => 1 + (i % 3)], ['added words', 'text', (i) => 'w' + (i % 3)]];
      const wide = { ...dataset, variables: [...dataset.variables, ...extra.map(([column, type]) => ({ id: 'id ' + column, name: column, type, role: type === 'text' ? 'nominal' : 'continuous' }))], rows: dataset.rows.map((row, i) => ({ ...row, ...Object.fromEntries(extra.map(([column, , f]) => [column, f(i)])) })) };
      const tries = [
        ...used.map((column) => [column, (state) => state]),
        ...optional.flatMap(([path, kind]) => extra.map(([column]) => [column, (state) => ({ ...state, values: { ...state.values, [path]: kind === 'matrix' ? { columns: ['id ' + column] } : { column: 'id ' + column } } }), path])),
      ];
      let records;
      try { records = await modelRecords(example, wide); await call(generated, wide, { records }); } catch { continue; }
      const at = Math.min(6, wide.rows.length - 2);
      const cut = { ...wide, rows: wide.rows.filter((_, i) => i !== at) };
      for (const [column, change, path] of tries) {
        const gap = { ...wide, rows: wide.rows.map((row, i) => (i === at ? { ...row, [column]: null } : row)) };
        const results = [];
        // A fit is made again without the row: the columns given with it must have as many rows.
        for (const data of [wide, wide, gap, cut]) try { results.push((await call(generated, data, { change, ...(data === cut ? {} : { records }) })).value); } catch { results.push(null); }
        const [first, again, withGap, complete] = results;
        if (!first || !withGap || !complete || !agrees(again, first)) continue;
        compared += 1;
        // The same as with the value: the function does not use the column.
          if (!agrees(withGap, complete) && !agrees(withGap, first)) problems.push(`${name}: ${path ?? column}${path ? ' = ' + column : ''}`);
      }
    }
  }
  assert.ok(compared > 100, `only ${compared} compared`);
  const names = new Set(problems.map((item) => item.split(' ')[0]));
  assert.deepEqual(problems.filter((item) => !OTHER_MEANING[item.split(' ')[0]]), []);
  // Without the network, the sample datasets may be missing.
  if (!offline) assert.deepEqual(Object.keys(OTHER_MEANING).filter((name) => !names.has(name) && name !== 'kmeans'), [], 'exceptions no longer needed');
});

const presetOf = (fn, key) => generatedPresets('rs:' + fn).find((item) => !key || overloadKey(item.generated.overload) === key);
const dataOf = async (preset) => applyPresetColumns(preset, await exampleData(preset.data));
const withWords = (dataset, name, word) => ({ ...dataset, variables: [...dataset.variables, { id: 'id ' + name, name, type: 'text', role: 'nominal' }], rows: dataset.rows.map((row, i) => ({ ...row, [name]: word(i) })) });
const without = (dataset, places) => ({ ...dataset, rows: dataset.rows.filter((_, i) => !places.includes(i)) });
const emptied = (dataset, name, places) => ({ ...dataset, rows: dataset.rows.map((row, i) => (places.includes(i) ? { ...row, [name]: null } : row)) });

test('Page test, generalized Q interval: a row with an empty cell is left out, whichever column it is in', async () => {
  for (const [fn, key, columns] of [['pageTest', 'sig-01', ['method_a', 'method_b']], ['genqInterval', 'sig-01', ['y', 'v', 'a']]]) {
    const preset = presetOf(fn, key);
    const dataset = await dataOf(preset);
    const complete = await call(preset.generated, without(dataset, [2]));
    for (const column of columns) {
      const { value, resolved } = await call(preset.generated, emptied(dataset, column, [2]));
      assert.equal(resolved.leftOut, 1);
      assert.deepEqual(value, complete.value, `${fn} ${column}`);
    }
  }
});

test('a column of names given beside the data (the subjects of a Cox model) leaves the same rows out of both', async () => {
  const preset = presetOf('coxph', 'sig-02');
  const dataset = withWords(await dataOf(preset), 'person', (i) => 'p' + Math.floor(i / 2));
  const change = (state) => ({ ...state, values: { ...state.values, 'options.id': { column: 'id person' } } });
  const { value, resolved } = await call(preset.generated, emptied(dataset, 'person', [10, 11]), { change });
  assert.equal(resolved.leftOut, 2);
  const complete = await call(preset.generated, without(dataset, [10, 11]), { change });
  assert.deepEqual(value.coefficients, complete.value.coefficients);
});

test('a column given with a fitted model keeps as many rows as the data of the model', async () => {
  const preset = presetOf('vcovCL');
  const dataset = withWords(await dataOf(preset), 'site', (i) => 's' + (i % 30));
  const change = (state) => ({ ...state, values: { ...state.values, 'options.cluster': { column: 'id site' } } });
  // Said in the words of the function, not as a difference in length.
  await assert.rejects(call(preset.generated, emptied(dataset, 'site', [50]), { change }), /cannot handle NAs in 'cluster'/);
});

test('what a field that is not shown any more still holds leaves no row out', async () => {
  const preset = presetOf('blandAltmanRepeated');
  const dataset = withWords(await dataOf(preset), 'person', (i) => (i < 6 ? null : 'p' + i));
  const change = (state) => ({ ...state, values: { ...state.values, 'options.trueValue': 'varying', 'options.ySubject': { column: 'id person' } } });
  assert.equal((await call(preset.generated, dataset, { change })).resolved.leftOut, 0);
});
