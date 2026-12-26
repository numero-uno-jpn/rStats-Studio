import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ref } from 'vue';
import { analysisRegistry } from '../src/analyses/registry.js';
import { bindings } from '../src/generated/bindings/index.js';
import { presetDatasetToData, presetDatasets } from '../src/data/preset-datasets/index.js';
import {
  analysisPresets, applyPresetColumns, builtinDatasets, presetColumns, presetLabel, presetsFor,
  resolvePresetSettings, sameDatasetContent, sampleDatasetNames,
} from '../src/data/analysis-presets.js';
import { useAnalysisOptions } from '../src/composables/useAnalysisOptions.js';
import { createTranslator } from '../src/i18n/messages.js';
import { makeVariables, originalNames, readByExtension } from '../src/services/rstats-io.js';
import * as io from '@numero-uno-jpn/rstats/io';

// Thinned copies of the rStats.js sample datasets (same header as the published data.csv), read with
// the same rStats.js reader and column naming as the app (readCsv applies R's check.names).
const fixture = (name) => new URL('./fixtures/sample-datasets/' + name, import.meta.url);
const catalog = JSON.parse(readFileSync(fixture('catalog.json'), 'utf8'));
function sampleVariables(id) {
  const bytes = new Uint8Array(readFileSync(fixture(id + '.csv'))).buffer;
  const { result, kind } = readByExtension(io, bytes, 'csv');
  originalNames(io, bytes, 'csv', {}, result);
  return makeVariables(result, kind);
}

function presetVariables(preset) {
  if (preset.data.dataset) return presetDatasetToData(presetDatasets[preset.data.dataset]).variables;
  return preset.data.sample ? sampleVariables(preset.data.sample) : builtinDatasets[preset.data.builtin]().variables;
}

test('every analysis has at least one example', () => {
  // A typed table is its own example.
  for (const section of Object.keys(analysisRegistry).filter((id) => !analysisRegistry[id].typed)) {
    assert.ok(presetsFor(section).length > 0, section + ' has no example');
  }
});

test('examples use known analyses, unique ids and known data', () => {
  const ids = new Set();
  for (const preset of analysisPresets) {
    assert.ok(analysisRegistry[preset.section], preset.id + ': unknown analysis ' + preset.section);
    assert.ok(!ids.has(preset.id), 'duplicate example id ' + preset.id);
    ids.add(preset.id);
    if (preset.data.sample) {
      assert.ok(catalog.datasets.some((entry) => entry.id === preset.data.sample), preset.id + ': not in the rStats.js catalog');
      assert.ok(sampleDatasetNames[preset.data.sample], preset.id + ': no short name for ' + preset.data.sample);
    } else if (preset.data.dataset) {
      assert.ok(presetDatasets[preset.data.dataset], preset.id + ': unknown data');
    } else {
      assert.equal(typeof builtinDatasets[preset.data.builtin], 'function', preset.id + ': unknown builtin data');
    }
  }
});

test('example settings are analysis option names (the Notebook and project file keys)', () => {
  const { analysisOptionRefs } = useAnalysisOptions(ref({ variables: [], rows: [] }));
  for (const preset of analysisPresets) {
    for (const key of Object.keys(preset.settings)) {
      assert.ok(Object.hasOwn(analysisOptionRefs, key), preset.id + ': unknown setting ' + key);
    }
  }
});

test('every column an example names exists in its data', () => {
  for (const preset of analysisPresets) {
    const variables = presetVariables(preset);
    for (const name of presetColumns(preset)) {
      assert.ok(variables.some((variable) => variable.name === name), preset.id + ': no column ' + name);
    }
    assert.doesNotThrow(() => resolvePresetSettings(preset, variables), preset.id);
  }
});

test('column references resolve to ids, also inside arrays; functions give their value', () => {
  const preset = analysisPresets.find((item) => item.id === 'forecast-comparison-arima-xreg');
  const variables = presetVariables(preset);
  const settings = resolvePresetSettings(preset, variables);
  const idOf = (name) => variables.find((variable) => variable.name === name).id;
  assert.equal(settings.forecastCompareValueVariable, idOf('Value'));
  assert.deepEqual(settings.forecastCompareXregVariables, [idOf('Marketing'), idOf('Price')]);
  assert.equal(typeof settings.forecastCompareFutureXreg, 'string');
});

test('a missing column is reported by name, before anything is applied', () => {
  const preset = analysisPresets.find((item) => item.id === 'ttests-penguins');
  assert.throws(() => resolvePresetSettings(preset, [{ id: 'a', name: 'body_mass_g' }]), (error) => error.code === 'missing-column' && error.column === 'sex');
  const survival = analysisPresets.find((item) => item.id === 'survival-cohort');
  assert.throws(() => applyPresetColumns(survival, { variables: [] }), (error) => error.column === 'treatment');
});

test('column overrides change only the named columns', () => {
  const preset = analysisPresets.find((item) => item.id === 'survival-cohort');
  const dataset = { variables: [{ id: 'a', name: 'treatment', role: 'continuous' }, { id: 'b', name: 'event', role: 'continuous' }] };
  const next = applyPresetColumns(preset, dataset);
  assert.equal(next.variables[0].role, 'nominal');
  assert.equal(next.variables[1].role, 'continuous');
  assert.equal(dataset.variables[0].role, 'continuous');
});

test('labels: translated for Studio examples, "<data> — <columns>" for rStats.js samples', () => {
  const t = createTranslator('ja');
  for (const preset of analysisPresets) {
    const label = presetLabel(preset, t);
    assert.ok(label && label !== preset.labelKey, preset.id + ' has no label');
  }
  assert.equal(presetLabel(analysisPresets.find((item) => item.id === 'ttests-penguins'), t), 'Palmer penguins — body_mass_g, sex');
});

test('labels of generated examples: never empty; without a label or data, the values they enter', () => {
  const t = createTranslator('ja');
  for (const binding of bindings) {
    for (const preset of presetsFor('rs:' + binding.fn).filter((item) => item.generated)) {
      assert.ok(presetLabel(preset, t, 'ja'), preset.id + ' has no label');
    }
  }
  assert.equal(presetLabel(presetsFor('rs:dlogis').find((item) => item.generated), t, 'ja'), 'x = [-4, -2, 0, 2, 4], location = 0, scale = 1');
});

test('same data: two loads of the same data match although their ids differ; any change makes them differ', () => {
  const load = () => presetDatasetToData(presetDatasets['basic-vectors']);
  const first = load();
  assert.notEqual(first.variables[0].id, load().variables[0].id);
  assert.equal(sameDatasetContent(first, load()), true);
  const cell = load();
  cell.rows[3] = { ...cell.rows[3], x: 99 };
  assert.equal(sameDatasetContent(cell, load()), false);
  const role = load();
  role.variables = role.variables.map((variable) => (variable.name === 'group' ? { ...variable, role: 'ordinal' } : variable));
  assert.equal(sameDatasetContent(role, load()), false);
  assert.equal(sameDatasetContent({ ...first, rows: first.rows.slice(1) }, load()), false);
  assert.equal(sameDatasetContent({ ...first, rowFilter: { expression: 'x > 2' } }, load()), false);
  assert.equal(sameDatasetContent(null, load()), false);
});
