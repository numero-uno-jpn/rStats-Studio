// A card is calculated from the data and settings it shows: after the columns or the rows change, on other data, from the
// data kept with it, and after the work is saved and opened again.
import test from 'node:test';
import assert from 'node:assert/strict';
import { watch } from 'vue';
import { notebookApp, withColumn, withoutColumn } from './helpers/notebook-app.js';
import { createSampleDataset } from '../src/data/sample.js';
import { creationDataset } from '../src/services/dataset-versions.js';
import { createProjectSnapshot, parseProjectSnapshot } from '../src/services/project-file.js';
import { normalizeNotebookBlocksOnLoad } from '../src/services/notebook.js';

const json = (value) => JSON.parse(JSON.stringify(value));
const rounded = (values) => Array.from(values ?? [], (value) => Number(value.toFixed(4)));
const coefficients = (card) => rounded(card.result.values.coefficients ?? card.result.values.estimate ?? card.result.values.coef);
const terms = (card) => card.result.values.coefNames;
const squares = (row, index) => (index * index) % 7;
const moved = (data, id, index) => {
  const others = data.variables.filter((variable) => variable.id !== id);
  others.splice(index, 0, data.variables.find((variable) => variable.id === id));
  return { ...data, variables: others };
};
// The same names in other data, whose columns have other ids (and another order).
function otherData(order = ['Subject', 'Group', 'Follow-up', 'Age', 'Score', 'Event', 'Severity']) {
  const data = createSampleDataset();
  return { ...data, id: 'other', variables: order.map((name) => ({ ...data.variables.find((variable) => variable.name === name) })).map((variable) => ({ ...variable, id: 'new-' + variable.id })) };
}
const open = (app, data) => { app.change(data); app.choices.applyDatasetDefaults(app.dataset.value); };
const COX = { coxEventValue: '1', coxStrataVariable: '', coxFormula: 'Surv(Follow_x2d_up, Event) ~ Age' };
const lmState = { overloadId: 'sig-01', values: {}, slots: {}, formula: 'Score ~ Group', levels: {} };
const emmState = (id) => ({ overloadId: 'sig-03', values: { object: { card: id }, specs: { columns: ['group'] } }, slots: {}, formula: null, levels: {} });
async function modelAndMeans(app) {
  const model = await app.run('rs:lm', { generatedForms: { 'rs:lm': lmState } });
  assert.ok(model, app.error());
  const means = await app.run('rs:emmeans', { generatedForms: { 'rs:lm': lmState, 'rs:emmeans': emmState(model.id) } });
  assert.ok(means, app.error());
  return { model, means };
}
// The work saved in a file and opened.
function reopened(app) {
  const project = parseProjectSnapshot(json(createProjectSnapshot(app.dataset.value, app.notebook.analysisHistory.value, { datasetVersions: app.notebook.datasetVersions.value })));
  const cards = normalizeNotebookBlocksOnLoad(project.notebook, { datasetId: project.dataset.id, revision: project.dataset.revision });
  return notebookApp(project.dataset, { cards, versions: project.datasetVersions });
}
const shown = (card) => card.result.formattedByLocale.en;

for (const [name, section, settings] of [
  ['generalized linear model', 'glm', { glmFormula: 'Score ~ Age' }],
  ['linear regression', 'regression', { regressionFormula: 'Score ~ Age + factor(Group)' }],
  ['Cox regression', 'coxph', COX],
]) {
  test(`${name}: calculated again after a column is put in, moved or deleted, the formula means the same columns`, async () => {
    const app = notebookApp();
    const card = await app.run(section, settings);
    assert.ok(card, app.error());
    const first = coefficients(card);
    assert.ok(first.length);
    const start = app.dataset.value;
    for (const next of [
      withColumn(start, 0, { id: 'x', name: 'X', type: 'number', role: 'continuous' }, squares),
      withColumn(start, 3, { id: 'x', name: 'Age_log10', type: 'number', role: 'continuous' }, (row) => Math.log10(row.Age)),
      moved(start, 'severity', 0),
      withoutColumn(start, 'subject'),
    ]) {
      app.change({ ...next, revision: app.dataset.value.revision });
      const again = await app.rerun(card);
      assert.equal(app.error(), '');
      assert.deepEqual(coefficients(again), first);
      assert.equal(app.state(card), 'latest');
    }
    // Opening the card, and the form that stays open while the columns change.
    app.change({ ...start, revision: app.dataset.value.revision });
    app.notebook.openHistory(app.card(card));
    app.change(withoutColumn(app.dataset.value, 'subject'));
    await app.notebook.runAnalysis();
    assert.deepEqual(coefficients(app.notebook.analysisHistory.value[0]), first);
  });
}

test('a formula whose column was deleted is not calculated: the message names the column; Undo brings the formula back', async () => {
  const app = notebookApp();
  const card = await app.run('glm', { glmFormula: 'Score ~ Age + Follow_x2d_up' });
  const first = coefficients(card);
  app.change(withoutColumn(app.dataset.value, 'age'));
  await app.rerun(card);
  assert.match(app.error(), /formula.*Age/);
  assert.deepEqual(coefficients(app.card(card)), first);
  assert.notEqual(app.card(card).status, 'latest');
  app.editing.undoDatasetEdit();
  assert.equal(app.options.glmFormula.value.replace(/\s/g, ''), 'Score~Age+Follow_x2d_up');
  assert.deepEqual(coefficients(await app.rerun(card)), first);
});

test('on other data with the same columns in another order, the settings follow the columns', async () => {
  const runs = [
    ['regression', { regressionFormula: 'Score ~ Age' }],
    ['regression', { regressionFormula: 'Score ~ Group', regressionLevels: { group: 'Treatment,Control' } }],
    ['glm', { glmFormula: 'Score ~ Age * Follow_x2d_up' }],
    ['coxph', { ...COX, coxSurvivalProfiles: [{ id: 'p', label: 'P1', values: { age: '50' } }] }],
  ];
  for (const [section, settings] of runs) {
    const app = notebookApp();
    const card = await app.run(section, settings);
    assert.ok(card, app.error());
    open(app, otherData());
    assert.equal(app.state(card), 'otherData');
    const again = await app.runAsNew(card);
    assert.equal(app.error(), '', section);
    assert.notEqual(again.id, card.id);
    assert.deepEqual(terms(again)?.length, terms(card)?.length);
    assert.deepEqual(coefficients(again), coefficients(card));
    if (section === 'coxph') assert.deepEqual(json(again.options.coxSurvivalProfiles[0].values), { 'new-age': '50' });
    if (settings.regressionLevels) assert.deepEqual(json(again.options.regressionLevels), { 'new-group': 'Treatment,Control' });
  }
});

test('a generated analysis on other data takes the columns of the same names, or those chosen', async () => {
  const state = { overloadId: 'sig-02', values: {}, slots: { response: ['score'], group: ['group'] }, formula: null, levels: { group: ['Treatment', 'Control'] } };
  const app = notebookApp();
  const card = await app.run('rs:tTest', { generatedForms: { 'rs:tTest': state } });
  assert.ok(card, app.error());
  open(app, otherData());
  const again = await app.runAsNew(card);
  assert.equal(app.error(), '');
  assert.equal(shown(again), shown(card));
  const written = json(again.options.generatedForms['rs:tTest']);
  assert.deepEqual([written.slots, Object.keys(written.levels)], [{ response: ['new-score'], group: ['new-group'] }, ['new-group']]);
  const chosen = await app.runAsNew(app.card(card), new Map([['score', 'new-age'], ['group', 'new-group']]));
  assert.equal(app.error(), '');
  assert.notEqual(shown(chosen), shown(card));
});

test('compared with a new calculation from the data kept with them, regressions show no difference', async () => {
  for (const settings of [
    { regressionModelType: 'linear', outcomeVariable: 'followup', predictorVariable: 'score' },
    { regressionModelType: 'ordinal', ordinalResponseVariable: 'severity', ordinalPredictorVariables: ['age', 'score'], ordinalPlotVariable: 'score', ordinalPlotAt: '{"Age":60}' },
  ]) {
    const app = notebookApp();
    const card = await app.run('regression', settings);
    assert.ok(card, app.error());
    app.notebook.toggleNotebookFixed(app.card(card));
    // Also after the columns moved: the saved settings are for the saved data.
    app.change(moved(app.dataset.value, 'severity', 0));
    app.notebook.compareNotebookBlock(app.card(card));
    await app.settled();
    assert.equal(app.error(), '');
    const { comparison } = app.notebook.analysisHistory.value[0];
    assert.equal(comparison.differenceCount, 0, JSON.stringify(comparison.differences?.slice(0, 3)));
  }
});

test('a comparison brings back the data of the card it is of, and says so where only its columns are left', async () => {
  const app = notebookApp();
  const card = await app.run('regression', { regressionModelType: 'linear', outcomeVariable: 'followup', predictorVariable: 'score' });
  assert.ok(card, app.error());
  app.notebook.toggleNotebookFixed(app.card(card));
  app.notebook.compareNotebookBlock(app.card(card));
  await app.settled();
  const [made] = app.notebook.analysisHistory.value;
  assert.equal(made.comparisonOf, card.id);
  const versions = app.notebook.datasetVersions.value;
  const back = creationDataset(made, versions);
  assert.deepEqual([back.dataset.variables.length, back.reduced], [app.dataset.value.variables.length, false]);
  const without = creationDataset(made, {});
  assert.ok(without.dataset.variables.length < app.dataset.value.variables.length);
  assert.equal(without.reduced, true);
});

test('the marginal means of a model are out of date with the model, and calculated from the model made again', async () => {
  const app = notebookApp();
  const { model, means } = await modelAndMeans(app);
  const before = shown(means);
  assert.equal(app.state(means), 'latest');
  app.change({ ...app.dataset.value, rowFilter: { expression: 'Age > 50' } });
  assert.deepEqual([app.state(model), app.state(means)], ['stale', 'stale']);
  // The means alone are calculated again: the model comes first.
  const again = await app.rerun(means);
  assert.equal(app.error(), '');
  assert.match(shown(again), /20\.25/);
  assert.match(shown(again), /29\.2/);
  assert.notEqual(shown(again), before);
  assert.deepEqual([app.state(model), app.state(means), app.card(means).status], ['latest', 'latest', 'latest']);
  // The model alone is calculated again: the means are out of date with it.
  app.change({ ...app.dataset.value, rowFilter: { expression: 'Age > 45' } });
  await app.rerun(model);
  assert.deepEqual([app.state(model), app.state(means), app.card(means).status], ['latest', 'stale', 'stale']);
  // The same model again changes nothing.
  await app.rerun(means);
  await app.rerun(model);
  assert.deepEqual([app.state(model), app.state(means)], ['latest', 'latest']);
});

test('a model whose settings were changed puts the cards that use it out of date', async () => {
  const app = notebookApp();
  const { model, means } = await modelAndMeans(app);
  app.notebook.openHistory(app.card(model));
  app.options.generatedForms.value = { ...json(app.options.generatedForms.value), 'rs:lm': { ...lmState, formula: 'Score ~ Group + Age' } };
  await app.notebook.runAnalysis({ targetRecordId: model.id });
  assert.equal(app.error(), '');
  assert.deepEqual([app.state(model), app.state(means), app.card(means).status], ['latest', 'stale', 'stale']);
});

test('a saved card without the key of its model is not compared with the help of a model calculated later', async () => {
  const comparedAfter = async (later) => {
    const app = notebookApp();
    const { model, means } = await modelAndMeans(app);
    app.notebook.toggleNotebookFixed(app.card(means));
    // As saved before the keys of the models were kept, with the model calculated before or after the card.
    app.notebook.analysisHistory.value = app.notebook.analysisHistory.value.map((record) => {
      const at = { createdAt: '2026-12-20T10:00:00.000Z', updatedAt: '2026-12-20T10:00:00.000Z' };
      if (record.id === model.id) return { ...record, ...at, ...(later ? { updatedAt: '2026-12-20T11:00:00.000Z' } : {}) };
      return record.id === means.id ? { ...record, ...at, updatedAt: '2026-12-20T10:30:00.000Z', dependencies: { ...record.dependencies, models: undefined } } : record;
    });
    app.notebook.compareNotebookBlock(app.card(means));
    await app.settled();
    return { error: app.error(), comparison: app.notebook.analysisHistory.value[0].comparison };
  };
  const same = await comparedAfter(false);
  assert.equal(same.error, '');
  assert.equal(same.comparison.differenceCount, 0);
  const replaced = await comparedAfter(true);
  assert.notEqual(replaced.error, '');
  assert.equal(replaced.comparison ?? null, null);
});

test('a fixed model that does not match the data is not used', async () => {
  const app = notebookApp();
  const { model, means } = await modelAndMeans(app);
  const before = shown(means);
  app.notebook.toggleNotebookFixed(app.card(model));
  app.change({ ...app.dataset.value, rowFilter: { expression: 'Age > 50' } });
  await app.rerun(means);
  assert.match(app.error(), /fixed/);
  assert.equal(shown(app.card(means)), before);
  assert.notEqual(app.state(means), 'latest');
});

test('the queue makes the models first, and a model that fails leaves no card waiting', async () => {
  const app = notebookApp();
  const { model, means } = await modelAndMeans(app);
  app.change({ ...app.dataset.value, rowFilter: { expression: 'Age > 50' } });
  app.notebook.enqueueNotebookRecalculations([means.id]);
  const until = Date.now() + 5000;
  while (app.card(means).status !== 'latest' && Date.now() < until) await new Promise((resolve) => { setTimeout(resolve, 5); });
  assert.match(shown(app.card(means)), /20\.25/);
  assert.equal(app.state(model), 'latest');
  app.change({ ...app.dataset.value, rowFilter: { expression: 'Age > 1000' } });
  app.notebook.enqueueNotebookRecalculations([means.id]);
  await new Promise((resolve) => { setTimeout(resolve, 300); });
  assert.equal(app.notebook.analysisHistory.value.some((card) => card.status === 'running'), false);
  assert.notEqual(app.card(means).status, 'latest');
});

test('a run of the reader stops the queue while it makes a model; the card is calculated after it', async () => {
  const app = notebookApp();
  const { means } = await modelAndMeans(app);
  app.change({ ...app.dataset.value, rowFilter: { expression: 'Age > 50' } });
  const together = [];
  const stop = watch(app.notebook.analysisHistory, (cards) => {
    if (app.notebook.analysisStatus.value === 'running') together.push(...cards.filter((card) => card.status === 'running' && card.id === means.id));
  }, { flush: 'sync' });
  app.notebook.enqueueNotebookRecalculations([means.id]);
  assert.ok(await app.run('descriptives', { analysisVariable: 'age' }), app.error());
  const until = Date.now() + 5000;
  while (app.card(means).status !== 'latest' && Date.now() < until) await new Promise((resolve) => { setTimeout(resolve, 5); });
  stop();
  assert.equal(together.length, 0);
  assert.match(shown(app.card(means)), /20\.25/);
});

test('after the work is saved and opened again, a model can still be used by other analyses', async () => {
  const app = notebookApp();
  const state = { overloadId: 'sig-01', values: {}, slots: {}, formula: 'Score ~ Age + (1 | Group)', levels: {} };
  const model = await app.run('rs:lmer', { generatedForms: { 'rs:lmer': state } });
  assert.ok(model, app.error());
  const { means } = await modelAndMeans(app);
  const opened = reopened(app);
  assert.equal(opened.state(means), 'latest');
  const saved = json(opened.card(model));
  assert.equal(opened.state(model), 'latest');
  const { bindingFor } = await import('../src/generated/catalog.js');
  const confint = bindingFor('rs:confintLmer').overloads[0];
  const path = Object.keys(confint.models)[0];
  const card = await opened.run('rs:confintLmer', { generatedForms: { 'rs:confintLmer': { overloadId: confint.id, values: { [path]: { card: model.id } }, slots: {}, formula: null, levels: {} } } });
  assert.ok(card, opened.error());
  assert.deepEqual(json(opened.card(model)), saved, 'the card of the model stays as it was');
});

test('a control chart is out of date when the rows are put in another order; so is one saved before that was known', async () => {
  const app = notebookApp();
  const state = { overloadId: 'sig-01', values: { data: { column: 'score' }, 'options.type': 'xbar.one' }, slots: {}, formula: null, levels: {} };
  const card = await app.run('rs:qcc', { generatedForms: { 'rs:qcc': state } });
  assert.ok(card, app.error());
  const old = json(app.card(card));
  const test2 = await app.run('rs:tTest', { generatedForms: { 'rs:tTest': { overloadId: 'sig-02', values: {}, slots: { response: ['score'], group: ['group'] }, formula: null, levels: {} } } });
  assert.ok(test2, app.error());
  const sorted = { ...app.dataset.value, rows: app.dataset.value.rows.slice().sort((a, b) => a.Score - b.Score) };
  app.change(sorted);
  assert.equal(app.state(card), 'stale');

  const { analysisSignature } = await import('../src/services/analysis-signature.js');
  const dependencies = { ...old.dependencies, rowOrderSensitive: false };
  const start = createSampleDataset();
  const before = { ...old, dependencies, signature: analysisSignature(old.inputSnapshot.dataset, dependencies) };
  const same = { ...start, id: old.datasetId, rows: json(old.inputSnapshot.dataset.rows).map((row, index) => ({ ...start.rows[index], ...row })) };
  const [kept] = normalizeNotebookBlocksOnLoad([before], { datasetId: same.id, revision: same.revision });
  assert.equal(kept.dependencies.rowOrderSensitive, true);
  assert.equal(notebookApp(same, { cards: [kept] }).state(kept), 'latest');
  assert.equal(notebookApp({ ...same, rows: sorted.rows }, { cards: [kept] }).state(kept), 'stale');
});

test('a card without the value of the event (saved before it could be chosen) counts 1 as the event', async () => {
  for (const [section, key, settings] of [['coxph', 'coxEventValue', COX], ['survival', 'survivalEventValue', { survivalEventValue: '1' }]]) {
    const app = notebookApp();
    const card = await app.run(section, settings);
    assert.ok(card, app.error());
    const { [key]: _value, ...options } = json(card.options);
    app.notebook.analysisHistory.value = [{ ...json(card), options }];
    app.options[key].value = '0';
    const again = await app.rerun(card);
    assert.equal(app.error(), '');
    assert.equal(shown(again), shown(card));
  }
});

test('a card copied or deleted while it is calculated does not stay "calculating"', async () => {
  const app = notebookApp();
  const card = await app.run('glm', { glmFormula: 'Score ~ Age' });
  app.notebook.rerunNotebookBlock(app.card(card));
  assert.equal(app.card(card).status, 'running');
  app.notebook.duplicateNotebookBlock(app.card(card));
  await app.settled();
  // The run of the first card goes on when its copy is opened.
  const running = () => app.notebook.analysisHistory.value.filter((item) => item.status === 'running').length;
  for (let i = 0; i < 200 && running(); i += 1) await new Promise((resolve) => { setTimeout(resolve, 10); });
  assert.equal(running(), 0);
  assert.equal(app.card(card).status, 'latest');
  const { settledBlock } = await import('../src/services/notebook.js');
  assert.equal(settledBlock({ status: 'running', statusBeforeRun: 'latest' }).status, 'latest');
  assert.equal(settledBlock({ status: 'running' }).status, 'stale');
});

test('new data leave no formula of the data before; a formula that follows the choice still does after a column is moved', async () => {
  const app = notebookApp();
  app.options.regressionLevels.value = { group: 'Treatment,Control' };
  open(app, { ...createSampleDataset(), id: 'text', variables: [{ id: 'a', name: 'A', type: 'text', role: 'nominal' }], rows: [{ __rowId: '1', A: 'x' }] });
  assert.deepEqual([app.options.glmFormula.value, app.options.coxFormula.value, json(app.options.regressionLevels.value)], ['', '', {}]);
  open(app, createSampleDataset());
  assert.equal(app.options.glmFormula.value, 'Score ~ Age');
  app.change(withoutColumn(app.dataset.value, 'subject'));
  assert.equal(app.options.glmFormula.value, 'Score ~ Age');
  app.change(withoutColumn(app.dataset.value, 'age'));
  assert.doesNotMatch(app.options.glmFormula.value, /«/);
});
