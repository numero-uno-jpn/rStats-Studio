import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bindings } from '../src/generated/bindings/index.js';
import { generatedPresets } from '../src/generated/examples.js';
import { modelSpec, overloadKey } from '../src/generated/form-state.js';
import * as Plot from '@observablehq/plot';
import * as rs from '@numero-uno-jpn/rstats';
import * as rsTests from '@numero-uno-jpn/rstats/tests';
import { analysisFigures } from '../src/analyses/registry.js';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { chartData, chartDataTable } from '../src/charts/chart-data.js';
import { defaultChartOptions } from '../src/charts/chart-options.js';
import { FIGURE_FUNCTIONS } from '../src/generated/figures.js';
import { readable } from '../src/generated/outcomes.js';
import { createTranslator } from '../src/i18n/messages.js';
import { applyPresetColumns, builtinDatasets } from '../src/data/analysis-presets.js';
import { presetDatasetToData, presetDatasets } from '../src/data/preset-datasets/index.js';
import { validateDataset } from '../src/data/validation.js';
import { plainCopy } from '../src/services/plain-copy.js';
import { exampleData, runExample } from './helpers/generated-example.js';
import { sampleDataset } from './helpers/sample-data.js';

// Every example of the generated analyses (docs/presets/PRESETS_BRIEF.md) is loaded as "Load example" loads it
// (its data, the column names turned into IDs, the fitted models it uses made first from their own examples)
// and called once with rStats.js. The rStats.js sample datasets are downloaded once (tests/helpers/sample-data.js);
// without the network the test is skipped.
/** The figures of a result, drawn as components/ResultFigures.vue does, from what the page gets of it (services/plain-copy.js). */
async function drawFigures(fn, dataset, { state, slopes, intervals, given }, values) {
  const section = 'rs:' + fn;
  const record = { section, options: { generatedForms: { [section]: state } }, inputSnapshot: { dataset }, result: plainCopy({ kind: 'generated', fn, values: readable(values, given), ...(slopes ? { slopes } : {}), ...(intervals ? { intervals } : {}) }) };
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
        const figures = await drawFigures(binding.fn, dataset, made, value);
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

test('the data of every example pass the check made before an analysis runs', async (t) => {
  try {
    await sampleDataset('palmer-penguins');
  } catch (error) {
    t.skip('the rStats.js sample datasets could not be downloaded: ' + error.message);
    return;
  }
  const refused = [];
  for (const binding of bindings) {
    for (const preset of generatedPresets('rs:' + binding.fn).filter(({ data }) => data)) {
      const errors = validateDataset(applyPresetColumns(preset, await exampleData(preset.data)));
      if (errors.length) refused.push(`${preset.id}: ${errors[0]}`);
    }
  }
  assert.deepEqual(refused, []);
});

test('a field for the result of another analysis: at least one analysis leaves such a result in the log', () => {
  const kept = new Set(bindings.filter(({ fits }) => fits).map(({ fn }) => fn));
  const never = bindings.flatMap((binding) => binding.overloads.flatMap((overload) => Object.keys(overload.models ?? {})
    .filter((path) => !modelSpec(overload, path).kinds.some((fn) => kept.has(fn))).map((path) => `${binding.fn} ${path}`)));
  assert.deepEqual(never, []);
});

test('the parts of a decomposition and quasi-variances are calculated from the results left in the log', async () => {
  const bindingOf = (fn) => bindings.find((item) => item.fn === fn);
  const uses = [['remainder', 'dec', 'mstl'], ['seasadj', 'dec', 'mstl'], ['seasonalComponent', 'dec', 'mstl'], ['trendcycle', 'dec', 'mstl'], ['qvcalc', 'object', 'btAbilities']];
  for (const [fn, path, maker] of uses) {
    const [made] = generatedPresets('rs:' + maker);
    const [overload] = bindingOf(fn).overloads;
    const value = await runExample({ binding: bindingOf(fn), overload, example: { models: { [path]: maker } } }, applyPresetColumns(made, await exampleData(made.data)));
    assert.ok(Array.isArray(value) ? value.length : value.estimate.length, fn);
  }
});
