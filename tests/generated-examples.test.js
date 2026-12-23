import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { invokeUiFunction, resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { bindings } from '../src/generated/bindings/index.js';
import { exampleFormState, generatedPresets } from '../src/generated/examples.js';
import { overloadKey, resolveCall } from '../src/generated/form-state.js';
import { entryPointOf, functionMetadata, notebookModels } from '../src/generated/run.js';
import * as Plot from '@observablehq/plot';
import * as rs from '@numero-uno-jpn/rstats';
import * as rsTests from '@numero-uno-jpn/rstats/tests';
import { analysisFigures } from '../src/analyses/registry.js';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { chartData, chartDataTable } from '../src/charts/chart-data.js';
import { defaultChartOptions } from '../src/charts/chart-options.js';
import { FIGURE_FUNCTIONS } from '../src/generated/figures.js';
import { createTranslator } from '../src/i18n/messages.js';
import { applyPresetColumns, builtinDatasets } from '../src/data/analysis-presets.js';
import { presetDatasetToData, presetDatasets } from '../src/data/preset-datasets/index.js';
import { validateDataset } from '../src/data/validation.js';
import { sampleDataset } from './helpers/sample-data.js';

// Every example of the generated analyses (docs/presets/PRESETS_BRIEF.md) is loaded as "Load example" loads it
// (its data, the column names turned into IDs, the fitted models it uses made first from their own examples)
// and called once with rStats.js. The rStats.js sample datasets are downloaded once (tests/helpers/sample-data.js);
// without the network the test is skipped.
const metadataDir = new URL('../node_modules/@numero-uno-jpn/rstats-ui/metadata/', import.meta.url);
const manifests = {};
const manifest = (area) => (manifests[area] ??= JSON.parse(readFileSync(new URL(area + '.json', metadataDir), 'utf8')));
const apis = {};
const api = async (entry) => (apis[entry] ??= await import('@numero-uno-jpn/rstats/' + entry));
const datasets = new Map();

async function exampleData(data) {
  if (!data) return { id: 'none', variables: [], rows: [] };
  const key = JSON.stringify(data);
  if (!datasets.has(key)) {
    if (data.sample) datasets.set(key, await sampleDataset(data.sample));
    else if (data.builtin) datasets.set(key, builtinDatasets[data.builtin]());
    else if (data.dataset) datasets.set(key, presetDatasetToData(presetDatasets[data.dataset]));
    else throw new Error('Unknown data: ' + key);
  }
  return datasets.get(key);
}

// Run one example on `dataset`: its fitted models first (as Notebook cards), then the call.
async function runExample({ binding, overload, example }, dataset, depth = 0, made = {}) {
  const records = [];
  const modelCards = {};
  for (const [path, names] of Object.entries(example.models ?? {})) {
    if (depth > 3) throw new Error('fitted models refer to each other');
    modelCards[path] = [];
    for (const fn of [names].flat()) {
      if (typeof fn !== 'string') throw new Error(`models.${path}: write the name of a function (or a list of names), not ${JSON.stringify(fn)}`);
      const model = generatedPresets('rs:' + fn)[0];
      if (!model) throw new Error(`models.${path}: ${fn} has no example`);
      const value = await runExample(model.generated, dataset, depth + 1);
      const id = `card-${path}-${modelCards[path].length}-${fn}`;
      records.push({ id, section: 'rs:' + fn, result: { values: value }, dependencies: { columnIds: [] } });
      modelCards[path].push(id);
    }
  }
  const data = manifest(binding.area);
  const definition = resolveUiDefinition(data, binding.fn, overload.id);
  const overloadMetadata = functionMetadata(data, binding.fn).overloads.find((item) => item.id === overload.id);
  const state = exampleFormState({ definition, overload, example, variables: dataset.variables, modelCards });
  made.state = state;
  const resolved = resolveCall({ definition, overloadMetadata, overload, state, dataset, models: notebookModels(records) });
  if (resolved.problems.length) throw new Error(JSON.stringify(resolved.problems));
  const fn = (await api(entryPointOf(functionMetadata(data, binding.fn))))[binding.fn];
  const outcome = invokeUiFunction(fn, definition, resolved.values, resolved.context);
  if (!outcome.ok) throw new Error(JSON.stringify(outcome.errors.map((item) => item.message)));
  return outcome.value;
}

/** The figures of a result, drawn as components/ResultFigures.vue does. */
async function drawFigures(fn, dataset, state, values) {
  const section = 'rs:' + fn;
  const record = { section, options: { generatedForms: { [section]: state } }, inputSnapshot: { dataset }, result: { kind: 'generated', fn, values } };
  const rt = createTranslator('en');
  const figures = analysisFigures(record, 'en');
  const api = { core: rs, tests: rsTests };
  for (const figure of figures) {
    const { payload: given, context, kind, rows, x, y, group, xCategorical = false } = figure;
    const options = { ...defaultChartOptions(), ...figure.options };
    const data = given
      ? { kind, xScaleType: 'linear', yScaleType: 'linear', summary: '', ...(typeof given === 'function' ? await given(api) : given), ...(given.numeric ? { needsNumericX: true } : {}) }
      : await chartData({ ...context, kind, data: typeof rows === 'function' ? rows(api) : rows, xVariable: x, yVariable: y, groupVariable: group, xCategorical, options, t: rt, rt, resultLocale: 'en' });
    const spec = chartBuilderSpec(Plot, { width: 640, height: 320, colors: {} }, { ...data, options, pairs: figure.pairs, locale: 'en' });
    if (!spec.marks.flat(Infinity).filter(Boolean).length) throw new Error(`${figure.id} has no marks`);
    if (!chartDataTable(data, 'g').rows.length) throw new Error(`${figure.id} has an empty table`);
    if (/undefined|NaN/.test(`${figure.label} ${figure.note ?? ''} ${data.xLabel} ${data.yLabel}`)) throw new Error(`${figure.id}: a text is missing: ${figure.note} ${data.xLabel} ${data.yLabel}`);
  }
  return figures.map(({ id }) => id);
}

test('every example loads its data and runs with rStats.js', async (t) => {
  try {
    await sampleDataset('palmer-penguins');
  } catch (error) {
    t.skip('the rStats.js sample datasets could not be downloaded: ' + error.message);
    return;
  }
  const failures = [];
  const without = new Set(FIGURE_FUNCTIONS);
  let drawing = 0;
  let count = 0;
  for (const binding of bindings) {
    for (const preset of generatedPresets('rs:' + binding.fn)) {
      count += 1;
      const name = `${binding.fn} ${overloadKey(preset.generated.overload)}`;
      try {
        const dataset = applyPresetColumns(preset, await exampleData(preset.data));
        const made = {};
        const value = await runExample(preset.generated, dataset, 0, made);
        const from = performance.now();
        const figures = await drawFigures(binding.fn, dataset, made.state, value);
        drawing += performance.now() - from;
        if (figures.length) without.delete(binding.fn);
      } catch (error) {
        failures.push(`${name}: ${error.message}`);
      }
    }
  }
  assert.ok(count > 0, 'some bindings have examples');
  assert.deepEqual(failures, []);
  t.diagnostic(`figures drawn in ${Math.round(drawing)} ms`);
  assert.deepEqual([...without].filter((fn) => bindings.some((item) => item.fn === fn && item.overloads.some((overload) => overload.example))), [], 'functions with figures show one for an example');
});

test('example shapes: known data, model names with examples, made datasets well formed', () => {
  const problems = [];
  for (const binding of bindings) {
    for (const overload of binding.overloads.filter((item) => item.example)) {
      const { example } = overload;
      const where = `${binding.fn} ${overloadKey(overload)}`;
      const data = example.data;
      if (data && !(data.sample || (data.builtin && builtinDatasets[data.builtin]) || (data.dataset && presetDatasets[data.dataset]))) problems.push(`${where}: data ${JSON.stringify(data)}`);
      for (const slot of Object.keys(example.slots ?? {})) if (!overload.formula?.slots?.[slot]) problems.push(`${where}: slot ${slot}`);
      for (const path of Object.keys(example.columns ?? {})) if (!overload.columns?.[path]) problems.push(`${where}: columns.${path} is not a column control of the binding`);
      for (const path of Object.keys(example.models ?? {})) if (!overload.models?.[path]) problems.push(`${where}: models.${path} is not a model control of the binding`);
    }
  }
  // Two `example` keys in one overload entry are not an error in JavaScript (the last one wins): count them in
  // the files against the overloads that have an example.
  const indexText = readFileSync(new URL('../src/generated/bindings/index.js', import.meta.url), 'utf8');
  for (const [, path] of indexText.matchAll(/from '\.\/([^']+)';/g)) {
    const text = readFileSync(new URL('../src/generated/bindings/' + path, import.meta.url), 'utf8');
    const written = (text.match(/\bexample:/g) ?? []).length;
    const fn = /fn: '([^']+)'/.exec(text)?.[1];
    const binding = bindings.find((item) => item.fn === fn);
    const kept = binding?.overloads.filter((item) => item.example).length ?? 0;
    if (written !== kept) problems.push(`${path}: ${written} "example:" written, ${kept} kept (two in one overload?)`);
  }
  for (const [id, definition] of Object.entries(presetDatasets)) {
    if (definition.id !== id) problems.push(`dataset ${id}: id`);
    for (const field of ['name', 'description']) for (const code of ['en', 'ja']) if (!definition[field]?.[code]) problems.push(`dataset ${id}: ${field}.${code}`);
    for (const field of ['license', 'made', 'checked']) if (!definition[field]) problems.push(`dataset ${id}: ${field}`);
    if (definition.rows.length > 500) problems.push(`dataset ${id}: more than 500 rows`);
    for (const row of definition.rows) if (row.length !== definition.variables.length) { problems.push(`dataset ${id}: a row of ${row.length} values`); break; }
    // The same check as loading the data in Studio (a type or a value Studio cannot hold stops the example).
    for (const error of validateDataset(presetDatasetToData(definition)).slice(0, 3)) problems.push(`dataset ${id}: ${error}`);
  }
  assert.deepEqual(problems, []);
});
