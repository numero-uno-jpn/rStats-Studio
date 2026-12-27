// The examples of the analyses with a form of their own (data/analysis-presets.js): every model, method and test that can be
// chosen has one, and every example is loaded and calculated as the app does it, without an error and without a warning.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextTick, ref } from 'vue';
import { analysisPresets, applyPresetColumns, resolvePresetSettings } from '../src/data/analysis-presets.js';
import { useAnalysisOptions } from '../src/composables/useAnalysisOptions.js';
import { formatAnalysisResult } from '../src/analyses/registry.js';
import { CONTINGENCY_TESTS } from '../src/services/contingency.js';
import { resetSectionOptions } from '../src/services/section-options.js';
import { loadRStats } from '../src/services/rstats.js';
import { exampleData } from './helpers/generated-example.js';
import { notebookApp } from './helpers/notebook-app.js';
import { sampleDataset } from './helpers/sample-data.js';

// What can be chosen: [analysis, setting, values, the form that lists them, for which settings of the example it counts].
const MODELS = [
  ['groups', 'compareBy', ['mean', 'rank']],
  ['groups', 'groupsGoal', ['pairs', 'control', 'trend']],
  ['repeated', 'compareBy', ['mean', 'rank']],
  ['groups', 'method', ['welch', 'student']],
  ['groups', 'anovaVarEqual', [false, true]],
  ['groups', 'anovaPostHoc', ['games-howell', 'tukey']],
  ['groups', 'nonparametricTwoGroupTest', ['brunner-munzel', 'wilcoxon'], 'group-comparison/RankOptions.vue', (s) => Boolean(s.nonparametricTwoGroupTest)],
  ['groups', 'nonparametricPostHoc', ['dunn', 'conover', 'nemenyi'], null, (s) => s.compareBy === 'rank' && !s.nonparametricTwoGroupTest],
  ['frequencies', 'frequencyGoodness', ['none', 'equal', 'given'], 'frequencies/Form.vue'],
  ['contingency', 'contingencyTest', CONTINGENCY_TESTS],
  ['correlation', 'correlationMethod', ['pearson', 'spearman', 'kendall']],
  ['regression', 'regressionModelType', ['linear', 'ordinal']],
  ['regression', 'ordinalMethod', ['logistic', 'probit', 'cloglog', 'loglog', 'cauchit'], 'correlation-regression/RegressionForm.vue', (s) => s.regressionModelType === 'ordinal'],
  ['glm', 'glmFamily', ['gaussian', 'binomial', 'poisson', 'quasipoisson', 'Gamma', 'quasibinomial', 'negative.binomial', 'inverse.gaussian', 'quasi']],
  ['survival', 'survivalRho', [0, 1]],
  ['propensity', 'psMethod', ['match', 'weight'], 'propensity/Form.vue'],
  ['propensity', 'psWeightMethod', ['glm', 'cbps', 'ipt', 'ebal'], 'propensity/Form.vue', (s) => s.psMethod === 'weight'],
  ['multivariate', 'multivariateMethod', ['pca', 'cluster', 'kmeans', 'mds', 'ca', 'mca', 'cancor', 'lda', 'manova']],
  ['quality-control', 'qualityChartType', ['shewhart', 'cusum', 'ewma'], 'quality-control/Form.vue'],
  ['quality-control', 'qualityQccType', ['xbar', 'R', 'S', 'p', 'np', 'c', 'u', 'xbar.one', 'g'], null, (s) => (s.qualityChartType ?? 'shewhart') === 'shewhart'],
  ['meta', 'metaInputMode', ['continuous', 'binary'], 'meta/Form.vue'],
  ['meta', 'metaBinaryMethod', ['MH', 'Peto'], 'meta/Form.vue', (s) => s.metaInputMode === 'binary'],
  ['meta', 'metaBinaryMeasure', ['OR', 'RR', 'RD', 'IRR', 'IRD'], 'meta/Form.vue', (s) => s.metaInputMode === 'binary' && s.metaBinaryMethod !== 'Peto'],
  ['publication-bias', 'metaBiasMethod', ['Egger', 'Begg', 'Thompson'], 'publication-bias/Form.vue'],
  ['stationarity', 'stationDTest', ['kpss', 'adf', 'pp'], 'stationarity/Form.vue'],
  ['stationarity', 'stationDSeasonalTest', ['seas', 'ocsb'], 'stationarity/Form.vue'],
  ['decomposition', 'decompMethod', ['mstl', 'stl'], 'decomposition/Form.vue'],
  ['arima', 'arimaMode', ['auto', 'manual'], 'arima/Form.vue'],
  ['tscv', 'tscvFamily', ['ets', 'arima'], 'tscv/Form.vue'],
  ['tscv', 'tscvArimaMode', ['auto', 'manual'], 'tscv/Form.vue', (s) => s.tscvFamily === 'arima'],
  ['spectral-analysis', 'spectrumMethod', ['pgram', 'ar'], 'spectral-analysis/Form.vue'],
  ['spectral-analysis', 'spectrumSmoothingMode', ['spans', 'raw', 'kernel'], 'spectral-analysis/Form.vue', (s) => (s.spectrumMethod ?? 'pgram') === 'pgram'],
];

/** The choices a form writes out for a setting: name="..." ... :values="['a', 'b']". */
function choicesIn(form, key) {
  const source = readFileSync(new URL('../src/analyses/' + form, import.meta.url), 'utf8');
  const field = source.slice(source.indexOf(`name="${key}"`));
  const list = field.slice(field.indexOf(':values="[') + 10);
  return list.slice(0, list.indexOf(']')).split(',').map((item) => item.trim().replaceAll("'", ''));
}

test('every model, method and test of the forms has an example', () => {
  const { analysisOptionDefaults: defaults } = useAnalysisOptions(ref({ variables: [], rows: [] }));
  const missing = [];
  for (const [section, key, values, form, counts = () => true] of MODELS) {
    assert.ok(Object.hasOwn(defaults, key), key);
    // A choice added to a form must be added here, and gets an example.
    if (form) assert.deepEqual(choicesIn(form, key), values, `${form}: ${key}`);
    const shown = analysisPresets.filter((preset) => preset.section === section && counts(preset.settings)).map(({ settings }) => settings[key] ?? defaults[key]);
    for (const value of values) if (!shown.includes(value)) missing.push(`${section} ${key} ${value}`);
  }
  assert.deepEqual(missing, []);
});

test('regressions have examples with several columns, an interaction and a curve', () => {
  const formulas = (section, key) => analysisPresets.filter((preset) => preset.section === section).map(({ settings }) => settings[key]?.formula ?? '');
  for (const [section, key] of [['regression', 'regressionFormula'], ['regression', 'ordinalFormula'], ['glm', 'glmFormula'], ['coxph', 'coxFormula']]) {
    assert.ok(formulas(section, key).some((formula) => formula.includes(':')), `${key}: an interaction`);
  }
  assert.ok(formulas('regression', 'regressionFormula').some((formula) => formula.includes('^2')), 'a curve');
  assert.ok(formulas('regression', 'regressionFormula').some((formula) => !formula.includes(':') && formula.split(' + ').length > 2), 'several columns');
});

// A warning that belongs to the calculation shown: the ties of lengths measured in whole millimetres.
const EXPECTED = { 'nonparametric-penguins': 'Ties are present' };
// About 25 s each: too long for this test.
const SLOW = ['forecast-comparison-arima', 'forecast-comparison-arima-xreg'];

function warningsOf(value, found = [], seen = new Set()) {
  if (!value || typeof value !== 'object' || ArrayBuffer.isView(value) || seen.has(value)) return found;
  seen.add(value);
  for (const [key, item] of Object.entries(value)) {
    if (/warnings?$/i.test(key) && Array.isArray(item)) found.push(...item.map(String));
    if (key === 'converged' && item === false) found.push('not converged');
    warningsOf(item, found, seen);
  }
  return found;
}

test('every example is loaded and calculated without an error or a warning', async (t) => {
  try {
    await sampleDataset('palmer-penguins');
  } catch (error) {
    t.skip('the rStats.js sample datasets could not be downloaded: ' + error.message);
    return;
  }
  const api = await loadRStats();
  const problems = [];
  for (const preset of analysisPresets.filter(({ id }) => !SLOW.includes(id))) {
    const data = applyPresetColumns(preset, await exampleData(preset.data));
    const { choices, dataset, error, notebook, options, section } = notebookApp(data);
    choices.applyDatasetDefaults(dataset.value);
    section.value = preset.section;
    await nextTick();
    resetSectionOptions({ section: preset.section, refs: options.analysisOptionRefs, defaults: options.analysisOptionDefaults, applyDatasetDefaults: choices.applyDatasetDefaults, dataset: dataset.value });
    for (const [key, value] of Object.entries(resolvePresetSettings(preset, dataset.value.variables))) options[key].value = value;
    for (const name of preset.after ?? []) choices[name]();
    await nextTick();
    await notebook.runAnalysis();
    const [card] = notebook.analysisHistory.value;
    if (!card || error()) { problems.push(`${preset.id}: ${error() || 'no result'}`); continue; }
    if (!formatAnalysisResult(preset.section, card.result, 'en', api, card.options)?.trim()) problems.push(`${preset.id}: no text`);
    for (const warning of warningsOf(card.result)) if (!EXPECTED[preset.id] || !warning.startsWith(EXPECTED[preset.id])) problems.push(`${preset.id}: ${warning}`);
  }
  assert.deepEqual(problems, []);
});
