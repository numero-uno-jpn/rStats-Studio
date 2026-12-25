// What the form shows is what rStats.js is given: whatever was done to the data and the settings before the run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextTick } from 'vue';
import { engineCalls } from './helpers/engine-calls.js';

const { notebookApp, withColumn } = await import('./helpers/notebook-app.js');
const { sampleDataset } = await import('./helpers/sample-data.js');
const { analysisPresets, applyPresetColumns, builtinDatasets, resolvePresetSettings } = await import('../src/data/analysis-presets.js');
const { unusableColumns } = await import('../src/services/analysis-dependencies.js');

const preset = (id) => analysisPresets.find((item) => item.id === id);
async function open(id, settings = {}) {
  const chosen = preset(id);
  const data = applyPresetColumns(chosen, chosen.data.sample ? await sampleDataset(chosen.data.sample) : builtinDatasets[chosen.data.builtin]());
  const app = notebookApp(data);
  app.choices.applyDatasetDefaults(data);
  app.section.value = chosen.section;
  // Twice: some settings are cleared by the watchers of others.
  for (let time = 0; time < 2; time += 1) {
    for (const [name, value] of Object.entries(resolvePresetSettings(chosen, data.variables))) if (app.options[name]) app.options[name].value = value;
    await nextTick();
  }
  for (const name of chosen.after ?? []) app.choices[name]();
  for (const [name, value] of Object.entries(settings)) app.options[name].value = value;
  await nextTick();
  return app;
}
async function calls(app) {
  const run = await engineCalls(async () => { await app.notebook.runAnalysis(); });
  return { calls: run.calls, error: app.error() };
}
const named = ({ calls: list }, name) => list.filter((call) => call.name === name);

/** The data after a column was deleted, or marked as not used. */
const without = {
  missing: (data, id) => ({ ...data, revision: data.revision + 1, variables: data.variables.filter((v) => v.id !== id) }),
  excluded: (data, id) => ({ ...data, revision: data.revision + 1, variables: data.variables.map((v) => (v.id === id ? { ...v, excluded: true } : v)) }),
};

// Settings that may be left empty: without the column the analysis would silently be another one.
for (const [id, option] of [
  ['survival-cohort', 'survivalGroupVariable'], ['cuminc-cohort', 'cumincGroupVariable'], ['quality-control-iris', 'qualitySubgroupVariable'],
  ['arima-builtin', 'arimaOrderVariable'], ['ets-builtin', 'etsOrderVariable'], ['multivariate-iris-pca', 'multivariateVariables'],
  ['meta-cumulative-sample', 'metaStudyVariable'], ['glm-cohort', 'glmPredictorVariables'], ['coxph-cohort', 'coxPredictorVariables'],
]) {
  test(`${id}: ${option} deleted or not used: nothing is calculated, and the column is named`, async () => {
    for (const kind of ['missing', 'excluded']) {
      const app = await open(id);
      if (![app.options[option].value].flat()[0]) app.options[option].value = app.dataset.value.variables[0].id;
      const column = [app.options[option].value].flat()[0];
      const { name } = app.dataset.value.variables.find((variable) => variable.id === column);
      app.dataset.value = without[kind](app.dataset.value, column);
      await nextTick();
      const run = await calls(app);
      assert.deepEqual(run.calls, [], kind);
      assert.ok(run.error.includes(name), `${kind}: ${run.error}`);
    }
  });
}

test('a column in a setting that is not shown does not stop the analysis', () => {
  const data = { variables: [{ id: 'x', name: 'x' }, { id: 'y', name: 'y' }] };
  const none = (section, options) => assert.deepEqual(unusableColumns(section, options, data), [], section);
  none('multivariate', { multivariateMethod: 'pca', multivariateVariables: ['x', 'y'], multivariateLabelVariable: 'gone' });
  none('forecast-comparison', { forecastCompareValueVariable: 'x', forecastCompareModels: ['naive', 'ses'], forecastCompareXregVariables: ['gone'] });
  none('survival', { survivalTimeVariable: 'x', survivalStatusVariable: 'y', survivalIdVariable: 'gone' });
  none('quality-control', { qualityChartType: 'cusum', qualityValueVariable: 'x', qualitySubgroupVariable: 'gone' });
  none('glm', { glmResponseVariable: 'x', glmLink: 'identity', glmSubgroupExposureVariable: 'gone', glmSubgroupVariables: ['gone'] });
  none('regression', { regressionModelType: 'linear', outcomeVariable: 'x', ordinalResponseVariable: 'gone', regressionEmmVariables: ['gone'] });
  for (const [section, options] of [['glm', { glmResponseVariable: 'x', glmLink: 'logit', glmSubgroupExposureVariable: 'y', glmSubgroupVariables: ['gone'] }], ['coxph', { coxTimeVariable: 'x', coxStatusVariable: 'y', coxChangeVariables: ['gone'] }]]) {
    assert.deepEqual(unusableColumns(section, options, data).map(({ id }) => id), ['gone'], section);
  }
  assert.deepEqual(unusableColumns('multivariate', { multivariateMethod: 'cluster', multivariateVariables: ['x', 'y'], multivariateLabelVariable: 'gone' }, data, new Map([['gone', 'site']])),
    [{ kind: 'missing', id: 'gone', name: 'site' }]);
});

test('settings left over from another method or chart are neither used nor stop the analysis', async () => {
  const pca = await open('multivariate-iris-pca');
  const plain = await calls(pca);
  assert.equal(plain.error, '');
  const labelled = await open('multivariate-iris-pca');
  labelled.options.multivariateLabelVariable.value = labelled.options.multivariateVariables.value[0];
  assert.deepEqual(await calls(labelled), plain);

  const cusum = await calls(await open('quality-control-iris', { qualityChartType: 'cusum' }));
  assert.equal(cusum.error, '');
  assert.equal(named(cusum, 'cusum').length, 1);
  assert.deepEqual(await calls(await open('quality-control-iris', { qualityChartType: 'cusum', qualityLimits: '[3', qualityConfidenceLevel: '7' })), cusum);

  const [arima] = named(await calls(await open('arima-builtin', { arimaMode: 'manual', arimaLambda: 'none', arimaBiasAdj: true })), 'forecastArima');
  assert.equal('biasadj' in arima.args[1], false);
  const [ratio] = named(await calls(await open('meta-binary-builtin', { metaBinaryMeasure: 'RR' })), 'rmaMh');
  assert.equal('correct' in ratio.args[0], false);
  const [odds] = named(await calls(await open('meta-binary-builtin', { metaBinaryMeasure: 'OR', metaBinaryCorrect: false })), 'rmaMh');
  assert.equal(odds.args[0].correct, false);
});

test('columns inserted or put in another order do not change what is passed', async () => {
  // The names in the formulas stand for the places of the columns: read back as the columns.
  const passed = async (app) => {
    const run = await calls(app);
    assert.equal(run.error, '');
    const names = app.dataset.value.variables.map(({ name }) => name);
    return JSON.stringify(run.calls).replace(/\bv(\d+)\b/g, (_, place) => `«${names[place - 1]}»`);
  };
  const base = await passed(await open('survival-cohort'));
  const changed = await open('survival-cohort');
  const wider = withColumn(changed.dataset.value, 0, { id: 'new-1', name: 'new', type: 'number', role: 'continuous' }, (_, at) => at);
  changed.dataset.value = { ...wider, revision: wider.revision + 1, variables: wider.variables.toReversed() };
  await nextTick();
  assert.equal(await passed(changed), base);
});
