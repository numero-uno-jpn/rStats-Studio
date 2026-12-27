// What is calculated from the model of an analysis with a form of its own (analyses/handed-on.js) is what the same model gives
// when it was made in the generated form: the analyses that go on from a result, as the app runs them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextTick } from 'vue';
import { notebookApp } from './helpers/notebook-app.js';
import { exampleData, manifest } from './helpers/generated-example.js';
import { handedOn, makerOf, mayHandOn } from '../src/analyses/handed-on.js';
import { analysisPresets, applyPresetColumns, resolvePresetSettings } from '../src/data/analysis-presets.js';
import { createSampleDataset } from '../src/data/sample.js';
import { bindings } from '../src/generated/bindings/index.js';
import { bindingFor } from '../src/generated/catalog.js';
import { formDefinition } from '../src/generated/definition.js';
import { exampleFormState } from '../src/generated/examples.js';
import { modelSpec, overloadBinding } from '../src/generated/form-state.js';
import { analysisModuleFor } from '../src/analyses/registry.js';
import { usesOf } from '../src/services/analysis-steps.js';
import { createProjectSnapshot, parseProjectSnapshot } from '../src/services/project-file.js';
import { normalizeNotebookBlocksOnLoad } from '../src/services/notebook.js';
import { resetSectionOptions } from '../src/services/section-options.js';

const json = (value) => JSON.parse(JSON.stringify(value));
const shown = (card) => card.result.formattedByLocale.en;

/** Runs an analysis with the model of a card, as the button at a result opens it: the text of the result, or the error. */
async function goOn(app, card, { section, key, path }, more = {}) {
  const binding = bindingFor(section);
  const overload = overloadBinding(binding, key);
  const definition = formDefinition(manifest(binding.area), binding.fn, overload.id);
  const state = exampleFormState({ definition, overload, example: {}, variables: app.dataset.value.variables });
  state.values[path] = modelSpec(overload, path).multiple ? { cards: [card.id] } : { card: card.id };
  Object.assign(state.values, more);
  const made = await app.run(section, { generatedForms: { ...json(app.options.generatedForms.value), [section]: state } });
  return { made, text: made ? shown(made) : `error: ${app.error()}` };
}
const generated = (fn, formula, values = {}) => ({ generatedForms: { [`rs:${fn}`]: { overloadId: 'sig-01', values, slots: {}, formula, levels: {} } } });
// What some of them ask for besides the model.
const MORE = {
  emmeans: { specs: { columns: ['group'] } }, coxphResiduals: { 'options.type': 'martingale' },
  simSlopes: { 'options.pred': { column: 'age' }, 'options.modx': { column: 'group' } },
};

for (const { fn, own, all, works } of [
  { fn: 'lm', own: ['regression', { regressionFormula: 'Score ~ Age + Group' }], all: generated('lm', 'Score ~ Age + Group'), works: ['lmCooksDistance', 'lmRstandard', 'predict', 'emmeans', 'drop1', 'step', 'anova'] },
  { fn: 'glm', own: ['glm', { glmFamily: 'gaussian', glmLink: 'identity', glmFormula: 'Score ~ Age + Group' }], all: generated('glm', 'Score ~ Age + Group', { 'options.family': 'gaussian' }), works: ['glmCooksDistance', 'glmResiduals', 'glmPredict', 'emmeans', 'drop1', 'glmSummary'] },
  { fn: 'coxph', own: ['coxph', { coxEventValue: '1', coxStrataVariable: '', coxFormula: 'Surv(Follow_x2d_up, Event) ~ Age + Group' }], all: generated('coxph', 'Surv(Follow_x2d_up, Event) ~ Age + Group'), works: ['coxphResiduals', 'coxZph', 'emmeans', 'survfitCoxph'] },
]) {
  test(`${fn}: every analysis that goes on from it gives the same from the form of its own`, async () => {
    const app = notebookApp();
    const card = await app.run(...own);
    assert.ok(card, app.error());
    assert.equal(handedOn(card).fn, fn);
    const reference = await app.run(`rs:${fn}`, all);
    assert.ok(reference, app.error());
    const done = [];
    for (const found of usesOf(fn, bindings).filter(({ path }) => path)) {
      const use = found.section === 'rs:predict' ? { ...found, key: 'data' } : found; // the other form takes numbers only
      const name = use.section.slice(3);
      const ours = await goOn(app, card, use, MORE[name]);
      assert.equal(ours.text, (await goOn(app, reference, use, MORE[name])).text, name);
      if (ours.made) done.push(name);
    }
    assert.deepEqual(works.filter((name) => !done.includes(name)), []);
  });
}

async function runPreset(id) {
  const preset = analysisPresets.find((item) => item.id === id);
  const app = notebookApp(applyPresetColumns(preset, await exampleData(preset.data)));
  const { choices, dataset, options } = app;
  choices.applyDatasetDefaults(dataset.value);
  app.section.value = preset.section;
  await nextTick();
  resetSectionOptions({ section: preset.section, refs: options.analysisOptionRefs, defaults: options.analysisOptionDefaults, applyDatasetDefaults: choices.applyDatasetDefaults, dataset: dataset.value });
  for (const [key, value] of Object.entries(resolvePresetSettings(preset, dataset.value.variables))) options[key].value = value;
  for (const name of preset.after ?? []) choices[name]();
  await nextTick();
  await app.notebook.runAnalysis();
  const [card] = app.notebook.analysisHistory.value;
  assert.ok(card, `${id}: ${app.error()}`);
  return { app, card };
}
const PRESETS = [
  ['meta-builtin', 'metagen', 'baujat'], ['meta-regression-builtin', 'metareg', 'predictRma'], ['network-meta-builtin', 'netmeta', 'netrank'], ['decomposition-builtin', 'mstl', 'seasadj'],
  ['arima-builtin', 'forecastArima', 'forecastFromArima'], ['arima-auto', 'autoArima', 'arimaorder'], ['ets-builtin', 'ets', 'forecastEts'], ['cuminc-cohort', 'cuminc', 'timepoints', { times: [100, 200] }],
  ['multivariate-drinks-cluster', 'hclust', 'cutree', { 'options.k': 3 }], ['multivariate-iris-lda', 'lda', 'ldaPredict'], ['multivariate-penguin-bills', 'manova', 'manovaSummary'], ['multivariate-jobs-reasons', 'ca', 'caSummary'],
];
test('each of the other models is handed on and can be used', async (t) => {
  try { await exampleData(analysisPresets.find(({ id }) => id === 'multivariate-iris-lda').data); } catch (error) { t.skip(error.message); return; }
  const problems = [];
  for (const [id, fn, next, more] of PRESETS) {
    const { app, card } = await runPreset(id);
    assert.equal(handedOn(card)?.fn, fn, id);
    const use = usesOf(fn, bindings).find(({ section }) => section === `rs:${next}`);
    const { made, text } = await goOn(app, card, use, more);
    if (!made) problems.push(`${id}, ${next}: ${text}`);
    // The code of the second starts with that of the first.
    else if (!made.result.code?.js.includes(` ${fn}(`)) problems.push(`${id}, ${next}: ${fn} is not in the code`);
  }
  assert.deepEqual(problems, []);
});

test('an ordinal regression is handed on as such; what has no such model is not', async () => {
  const { app, card } = await runPreset('regression-ordinal');
  assert.equal(handedOn(card).fn, 'polr');
  const reference = await app.run('rs:polr', generated('polr', 'pain ~ treatment + age'));
  assert.ok(reference, app.error());
  const done = [];
  for (const use of usesOf('polr', bindings).filter(({ path }) => path)) {
    const name = use.section.slice(3);
    const more = name === 'emmeans' ? { specs: { columns: [app.dataset.value.variables.find((variable) => variable.name === 'treatment').id] } } : {};
    const ours = await goOn(app, card, use, more);
    assert.equal(ours.text, (await goOn(app, reference, use, more)).text, name);
    if (ours.made) done.push(name);
  }
  assert.deepEqual(['polrSummary', 'emmeans'].filter((name) => !done.includes(name)), []);
  assert.equal(handedOn({ section: 'meta', result: { kind: 'meta-binary', values: {} } }), null);
  assert.equal(handedOn({ section: 'multivariate', result: { kind: 'multivariate-pca', values: {} } }), null);
  assert.equal(handedOn({ section: 'ttests', result: { values: {} } }), null);
  assert.equal(mayHandOn('ttests'), false);
  assert.equal(handedOn({ section: 'glm' }), null);
});

test('a model of data the analysis made itself is not handed on; one with robust errors is, and says so', async () => {
  const data = createSampleDataset();
  data.variables = [...data.variables, ...['Site', 'Total', 'Hits'].map((name) => ({ id: name.toLowerCase(), name, type: name === 'Site' ? 'text' : 'integer', role: name === 'Site' ? 'nominal' : 'continuous', missingCodes: [] }))];
  data.rows = data.rows.map((row, i) => ({ ...row, Site: `s${i % 6}`, Total: 10, Hits: (i * 3) % 10 }));
  const gaps = { ...data, rows: data.rows.map((row, i) => (i === 2 ? { ...row, Site: '' } : row)) };
  const clustered = { regressionFormula: 'Score ~ Age', regressionErrors: 'cluster', regressionClusterVariable: 'site' };
  const app = notebookApp(data);
  const whole = await app.run('regression', clustered);
  assert.ok(whole, app.error());
  assert.equal(handedOn(whole).robust, true);
  const cut = await notebookApp(gaps).run('regression', clustered);
  assert.ok(cut);
  assert.equal(handedOn(cut), null);
  const grouped = await app.run('glm', { glmFamily: 'binomial', glmLink: 'logit', glmResponseVariable: 'hits', glmTrialsVariable: 'total', glmFormula: 'Hits ~ Age' });
  assert.ok(grouped, app.error());
  assert.equal(handedOn(grouped), null);
  // A Cox regression with a treatment that begins during follow-up: its rows are intervals, not those of the data.
  const { card: changing } = await runPreset(analysisPresets.find(({ section, settings }) => section === 'coxph' && settings.coxChangeVariables?.length).id);
  assert.equal(handedOn(changing), null);
});

test('the second result is out of date with the first, and can be calculated from a file', async () => {
  const app = notebookApp();
  const card = await app.run('glm', { glmFormula: 'Score ~ Age' });
  const use = usesOf('glm', bindings).find(({ section }) => section === 'rs:glmCooksDistance');
  const { made } = await goOn(app, card, use);
  assert.ok(made, app.error());
  assert.equal(app.state(made), 'latest');
  const project = parseProjectSnapshot(json(createProjectSnapshot(app.dataset.value, app.notebook.analysisHistory.value, { datasetVersions: app.notebook.datasetVersions.value })));
  const again = notebookApp(project.dataset, { cards: normalizeNotebookBlocksOnLoad(project.notebook, { datasetId: project.dataset.id, revision: project.dataset.revision }), versions: project.datasetVersions });
  const reopened = await goOn(again, again.card(card), use);
  assert.equal(reopened.text, shown(made));
  app.change({ ...app.dataset.value, rows: app.dataset.value.rows.map((row, i) => (i ? row : { ...row, Score: 99 })) });
  assert.notEqual(app.state(made), 'latest');
});

test('the analysis named for a model exists and makes it; comparisons are offered from the model they begin with', () => {
  for (const { overloads } of bindings) for (const { models } of overloads) for (const spec of Object.values(models ?? {})) {
    for (const fn of Array.isArray(spec) ? spec : spec.kinds) {
      const section = makerOf(fn);
      if (section) assert.ok(analysisModuleFor(section) && mayHandOn(section), fn);
    }
  }
  assert.deepEqual([makerOf('glm'), makerOf('forecastArima'), makerOf('autoArima'), makerOf('lmer')], ['glm', 'arima', 'rs:autoArima', 'rs:lmer']);
  const sections = (fn) => usesOf(fn, bindings).map(({ section }) => section);
  assert.ok(!sections('coxph').includes('rs:coxmeAnova') && sections('coxme').includes('rs:coxmeAnova'));
  assert.ok(!sections('glm').includes('rs:glmerAnova') && sections('glmer').includes('rs:glmerAnova'));
  assert.equal(usesOf('lm', bindings).find(({ section }) => section === 'rs:mediate').path, null);
  assert.deepEqual(usesOf('tTest', bindings), []);
});
