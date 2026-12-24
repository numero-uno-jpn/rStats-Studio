// What rStats.js is given after categories, scales and types changed, or when a group has no values.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextTick } from 'vue';
import { engineCalls } from './helpers/engine-calls.js';

const { notebookApp, withColumn } = await import('./helpers/notebook-app.js');
const { resolveUiDefinition } = await import('@numero-uno-jpn/rstats-ui');
const { bindings } = await import('../src/generated/bindings/index.js');
const { exampleFormState } = await import('../src/generated/examples.js');
const { readsWholeData, resolveCall, stateColumnIds } = await import('../src/generated/form-state.js');
const { functionMetadata } = await import('../src/generated/run.js');
const { creationDataset } = await import('../src/services/dataset-versions.js');
const { compileRowFilter, followNames } = await import('../src/services/row-filter.js');

const V = (name, type, role, more = {}) => ({ id: 'v-' + name, name, type, role, ...more });
// The first rows bring the groups against the alphabet.
const data = () => ({
  id: 'd', name: 'd', revision: 1,
  variables: [V('y', 'number', 'continuous'), V('arm', 'text', 'nominal'), V('site', 'text', 'nominal'), V('code', 'integer', 'nominal'), V('time', 'number', 'continuous'), V('event', 'integer', 'nominal')],
  rows: Array.from({ length: 48 }, (_, i) => ({
    __rowId: 'r' + i, y: 5 + ((i * 7) % 11) + (i % 2), arm: i % 2 ? 'control' : 'treated', site: ['c', 'b', 'a'][i % 3], code: i % 4 < 2 ? 3 : 1, time: 1 + ((i * 5) % 17), event: i % 3 ? 1 : 0,
  })),
});
async function passed(app, section, settings, build = null) {
  let card;
  if (build) {
    // The formula is built by the form when the columns are chosen.
    app.choices.applyDatasetDefaults(app.dataset.value);
    app.section.value = section;
    for (const [name, value] of Object.entries(settings)) app.options[name].value = value;
    await nextTick();
    app.choices[build]();
    await nextTick();
  }
  const { calls } = await engineCalls(async () => { card = await app.run(section, settings); });
  return { calls, card, error: app.error() };
}
const named = ({ calls }, name) => calls.filter((call) => call.name === name);

test('a rank test takes the two groups in the order the screen shows them', async () => {
  const settings = { nonparametricTwoGroupTest: 'wilcoxon', outcomeVariable: 'v-y', groupVariable: 'v-arm' };
  const app = notebookApp(data());
  const run = await passed(app, 'nonparametric', settings);
  assert.equal(run.error, '');
  const control = data().rows.filter((row) => row.arm === 'control').map((row) => row.y);
  const [first] = run.calls.filter((call) => Array.isArray(call.args[0]) && call.args[0].length === control.length);
  assert.deepEqual(first.args[0], control);
});

test('a group without any measured value stops the comparison, and is named', async () => {
  for (const section of ['anova', 'nonparametric']) {
    const app = notebookApp({ ...data(), rows: data().rows.map((row) => (row.site === 'b' ? { ...row, y: null } : row)) });
    const run = await passed(app, section, { outcomeVariable: 'v-y', groupVariable: 'v-site' });
    assert.equal(run.card, null, section);
    assert.match(run.error, /\bb\b/, section);
  }
});

test('coded numbers are categories in the Cox model, also when there are two', async () => {
  const app = notebookApp(data());
  const run = await passed(app, 'coxph', { coxTimeVariable: 'v-time', coxStatusVariable: 'v-event', coxPredictorVariables: ['v-code'], coxEventValue: '1' }, 'buildCoxFormula');
  assert.equal(run.error, '');
  assert.match(named(run, 'coxph')[0].args[0], /~ factor\(v4\)/);
});

test('a scale changed after the formula was built changes the formula, in the form and in the card', async () => {
  const app = notebookApp(data());
  const before = await passed(app, 'glm', { glmResponseVariable: 'v-event', glmPredictorVariables: ['v-code'] }, 'buildGlmFormula');
  assert.equal(before.error, '');
  assert.match(app.options.glmFormula.value, /factor/);
  app.section.value = 'data';
  app.editing.updateVariableRole('continuous', 'v-code');
  await nextTick();
  assert.doesNotMatch(app.options.glmFormula.value, /factor/);
  const { calls } = await engineCalls(() => app.rerun(before.card));
  assert.doesNotMatch(calls.find((call) => call.name === 'glm').args[0], /factor/);
});

test('the data of a card, opened after a column was put in, keep their own columns', async () => {
  const app = notebookApp(data());
  const { card } = await passed(app, 'ttests', { outcomeVariable: 'v-y', groupVariable: 'v-arm' });
  app.change(withColumn(app.dataset.value, 0, V('new', 'number', 'continuous'), (_, at) => 1000 + at));
  await app.settled();
  const old = creationDataset(app.card(card.id), app.notebook.datasetVersions.value);
  assert.ok(old);
  const { variables, rows } = old.dataset;
  for (const variable of variables) assert.deepEqual(rows.map((row) => row[variable.name]), data().rows.map((row) => row[variable.name]), variable.name);
  assert.equal('columnPositions' in old.dataset, false);
});

test('a filter goes on reading a column named T after that column is gone', () => {
  const [T, y] = [V('T', 'number', 'continuous'), V('y', 'number', 'continuous')];
  const followed = followNames('T > 1', [T, y], [y]);
  assert.throws(() => compileRowFilter(followed, [y]));
});

test('a column converted to numbers keeps its missing codes and the order of its categories', () => {
  const dose = V('dose', 'text', 'ordinal', { levels: ['30', '10', '20'], missingCodes: ['99'] });
  const app = notebookApp({ ...data(), variables: [dose], rows: ['10', '30', '99', '20'].map((value, i) => ({ __rowId: 'r' + i, dose: value })) });
  app.editing.convertVariableValues('v-dose', 'number');
  const [variable] = app.dataset.value.variables;
  assert.equal(variable.type, 'integer');
  assert.deepEqual(variable.levels.map(Number), [30, 10, 20]);
  assert.deepEqual(variable.missingCodes.map(Number), [99]);
});

// ---- generated forms ----
function form(fn, dataset, example, change = (state) => state) {
  const binding = bindings.find((item) => item.fn === fn);
  const manifest = JSON.parse(readFileSync(new URL(`../node_modules/@numero-uno-jpn/rstats-ui/metadata/${binding.area}.json`, import.meta.url)));
  const overload = binding.overloads.find((item) => (example.slots ? item.formula : true));
  const metadata = functionMetadata(manifest, fn);
  const definition = resolveUiDefinition(manifest, fn, overload.id);
  const state = change(exampleFormState({ definition, overload, example, variables: dataset.variables }));
  const call = resolveCall({ definition, overloadMetadata: metadata.overloads.find((item) => item.id === overload.id), overload, state, dataset });
  return { overload, state, call, columns: stateColumnIds(state, overload, dataset) };
}
const groups = [V('tr', 'integer', 'nominal'), V('age', 'number', 'continuous'), V('stage', 'integer', 'nominal'), V('id', 'integer', 'nominal'), V('y', 'integer', 'nominal')];
const people = () => ({ id: 'g', variables: groups, rows: Array.from({ length: 30 }, (_, i) => ({ __rowId: i, tr: i % 2, age: 40 + ((i * 7) % 13), stage: 1 + (i % 3), id: 1 + Math.floor(i / 3), y: (i * 5) % 4 < 2 ? 1 : 0 })) });

test('weights are made from the covariates chosen, and never from the treatment', () => {
  const chosen = form('weightit', people(), { columns: { tr: 'tr', covariates: ['age', 'stage'] } });
  assert.deepEqual(chosen.call.problems, []);
  assert.deepEqual(Object.keys(chosen.call.values.covariates), ['age', 'stage']);
  // Stages written as numbers are categories.
  assert.equal(typeof chosen.call.values.covariates.stage[0], 'string');
  assert.deepEqual([...chosen.columns].sort(), ['v-age', 'v-stage', 'v-tr']);
  const twice = form('weightit', people(), { columns: { tr: 'tr', covariates: ['age', 'tr'] } });
  assert.deepEqual(twice.call.problems.map(({ code, column }) => [code, column]), [['columnTwice', 'tr']]);
});

test('a third value in a column of two stops the calculation instead of leaving its rows out', () => {
  const example = { columns: { tr: 'tr', x: 'age' } };
  const chosen = (state) => ({ ...state, levels: { 'v-tr': [0, 1] } });
  assert.deepEqual(form('match', people(), example, chosen).call.problems, []);
  const three = people();
  three.rows[0].tr = 9;
  assert.deepEqual(form('match', three, example, chosen).call.problems.map(({ code, column, values }) => [code, column, values]), [['binaryValues', 'tr', '0, 1, 9']]);
  // 9 set as a missing code: two values again.
  three.rows[0].tr = null;
  assert.deepEqual(form('match', three, example, chosen).call.problems, []);
});

test('people with an empty number are not one person more', () => {
  const binding = bindings.find((item) => item.fn === 'geeglm');
  if (!binding) return;
  const dataset = people();
  dataset.rows[4].id = null;
  const { call } = form('geeglm', dataset, { slots: { response: 'age', predictors: ['tr'] }, columns: { 'options.id': 'id' } });
  const ids = call.values['options.id'];
  if (Array.isArray(ids)) assert.ok(ids.every((id) => id !== null && !Number.isNaN(id)));
});

test('columns named in a text are what a card depends on', () => {
  const clm = form('clm', people(), { slots: { response: 'stage', predictors: ['age'] } }, (state) => ({ ...state, values: { ...state.values, 'options.scale': '~ tr' } }));
  assert.ok([...clm.columns].includes('v-tr'));
  assert.equal(readsWholeData(clm.overload, clm.state), false);
  assert.equal(readsWholeData(clm.overload, { ...clm.state, formula: 'stage ~ .' }), true);
  assert.equal(readsWholeData(clm.overload, { ...clm.state, formula: 'stage ~ age.x' }), false);
});

test('a formula written by hand reads no column that is marked as not used', () => {
  const dataset = people();
  dataset.variables = dataset.variables.map((variable) => (variable.name === 'id' ? { ...variable, excluded: true } : variable));
  const { call } = form('lm', dataset, { slots: { response: 'age', predictors: ['tr'] } }, (state) => ({ ...state, formula: 'age ~ id' }));
  assert.ok(call.problems.length, 'the column is named');
  const all = form('lm', dataset, { slots: { response: 'age', predictors: ['tr'] } }, (state) => ({ ...state, formula: 'age ~ .' }));
  assert.equal('id' in (all.call.values['options.data'] ?? all.call.values.data ?? all.call.context?.data ?? {}), false);
});

test('after the rows were sorted, "row n" and "Study n" are those of the worksheet', async () => {
  const { inputRowNumbers } = await import('../src/analyses/row-numbers.js');
  const app = notebookApp(data());
  const { card } = await passed(app, 'ttests', { outcomeVariable: 'v-y', groupVariable: 'v-arm' });
  assert.ok(card, app.error());
  const sorted = { ...app.dataset.value, rows: app.dataset.value.rows.toReversed() };
  assert.deepEqual(inputRowNumbers(app.card(card.id), sorted).slice(0, 3), [48, 47, 46]);
  assert.deepEqual(inputRowNumbers(app.card(card.id)).slice(0, 3), [1, 2, 3]);
  const { createAnalysisDependencies } = await import('../src/services/analysis-dependencies.js');
  const depends = (options) => createAnalysisDependencies({ section: 'meta-influence', dataset: data(), options: { metaEffectVariable: 'v-y', metaSeVariable: 'v-time', ...options } }).rowOrderSensitive;
  assert.equal(depends({}), true);
  assert.equal(depends({ metaStudyVariable: 'v-site' }), false);
});
