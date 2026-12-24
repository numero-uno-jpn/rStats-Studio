// Results that were shown as program code or as NaN alone, and analyses of typed values taken for ones of the data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ecdf, mean } from '@numero-uno-jpn/rstats/descriptive';
import { applyPresetColumns } from '../src/data/analysis-presets.js';
import { bindings } from '../src/generated/bindings/index.js';
import { generatedPresets } from '../src/generated/examples.js';
import { readsNoData } from '../src/generated/form-state.js';
import { keepsMissing, readable } from '../src/generated/outcomes.js';
import { DATA_NOTES } from '../src/i18n/data-notes.js';
import { createAnalysisDependencies } from '../src/services/analysis-dependencies.js';
import { exampleData, runExample } from './helpers/generated-example.js';

test('the empirical distribution is given as its values at the observations', () => {
  const sample = [3, 1, 2, 2, NaN];
  assert.deepEqual(readable(ecdf(sample), [sample]), { x: [1, 2, 3], 'F(x)': [0.25, 0.75, 1] });
  assert.equal(readable(mean([1, 3]), [[1, 3]]), 2, 'any other result stays as it is');
});

test('missing values that a function was not told to leave out are noticed', () => {
  const definition = { controls: [{ path: 'x' }, { path: 'options.naRm', defaultValue: false }] };
  assert.equal(keepsMissing(definition, { x: [1, NaN] }), true);
  assert.equal(keepsMissing(definition, { x: [[1, 2], [NaN, 3]] }), true);
  assert.equal(keepsMissing(definition, { x: [1, NaN], 'options.naRm': true }), false);
  assert.equal(keepsMissing(definition, { x: [1, 2] }), false);
  assert.equal(keepsMissing({ controls: [{ path: 'x' }] }, { x: [1, NaN] }), false, 'no such setting');
  for (const key of ['missingKept', 'missingRefused']) assert.equal(new Set(DATA_NOTES[key]).size, 8);
});

test('no example has a missing value or program code as its whole result', async () => {
  for (const binding of bindings.filter(({ area }) => area === 'descriptive')) {
    for (const preset of generatedPresets('rs:' + binding.fn)) {
      const value = await runExample(preset.generated, applyPresetColumns(preset, await exampleData(preset.data)));
      assert.ok(!Number.isNaN(value), preset.id);
      if (Array.isArray(value) && typeof value[0] === 'number') assert.ok(value.some((item) => !Number.isNaN(item)), preset.id);
    }
  }
});

test('an analysis of typed values does not depend on the data, unless a column gives them', () => {
  const overloadOf = (fn) => bindings.find((binding) => binding.fn === fn).overloads[0];
  assert.equal(readsNoData(overloadOf('pnorm'), { values: { q: [0, 1] } }), true);
  assert.equal(readsNoData(overloadOf('pnorm'), { values: { q: { column: 'v-x' } } }), false);
  for (const fn of ['mean', 'lm', 'toRows', 'emmeans']) assert.equal(readsNoData(overloadOf(fn), { values: {} }), false, fn);
  const dependencies = createAnalysisDependencies({ section: 'rs:pnorm', dataset: { id: 'd', variables: [{ id: 'v-x' }] }, columnIds: [], independent: true });
  assert.equal(dependencies.independent, true);
  assert.equal(dependencies.datasetWide, false);
});
