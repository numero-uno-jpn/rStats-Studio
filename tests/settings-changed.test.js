import test from 'node:test';
import assert from 'node:assert/strict';
import { notebookApp } from './helpers/notebook-app.js';

const { nextTick } = await import('vue');
const { createOperationLog, loggedSettings, operationLogText, settingDifferences } = await import('../src/services/operation-log.js');

// The result shown and the settings on the screen (docs/UI_SPECIFICATION.ja.md §70).
async function regression() {
  const app = notebookApp();
  const idOf = (name) => app.dataset.value.variables.find((variable) => variable.name === name).id;
  const record = await app.run('regression', { outcomeVariable: idOf('Score'), predictorVariable: idOf('Age'), regressionFormula: 'Score ~ Age' });
  assert.ok(record, app.error());
  return { app, record };
}

test('a result says so when a setting of its analysis was changed, until it is changed back', async () => {
  const { app } = await regression();
  assert.equal(app.notebook.settingsChanged.value, false);
  app.options.regressionFormula.value = 'Score ~ Age + Group';
  await nextTick();
  assert.equal(app.notebook.settingsChanged.value, true);
  app.options.regressionFormula.value = 'Score ~ Age';
  await nextTick();
  assert.equal(app.notebook.settingsChanged.value, false);
});

test('running again, and opening the card again, settle it', async () => {
  const { app, record } = await regression();
  app.options.regressionFormula.value = 'Score ~ Age + Group';
  await nextTick();
  await app.notebook.runAnalysis();
  assert.equal(app.notebook.settingsChanged.value, false);
  app.notebook.openHistory(record);
  await nextTick();
  assert.equal(app.notebook.settingsChanged.value, false);
});

test('the settings of another analysis, and a new name of a column, change nothing', async () => {
  const { app } = await regression();
  app.options.arimaFrequency && (app.options.arimaFrequency.value = 7);
  await nextTick();
  assert.equal(app.notebook.settingsChanged.value, false);
  const data = app.dataset.value;
  app.change({
    ...data,
    variables: data.variables.map((variable) => (variable.name === 'Age' ? { ...variable, name: '年齢 (歳)' } : variable)),
    rows: data.rows.map(({ Age, ...row }) => ({ ...row, '年齢 (歳)': Age })),
  });
  await nextTick();
  assert.equal(app.notebook.settingsChanged.value, false);
});

test('the log names the columns, tells what changed, and has nothing typed by hand', () => {
  const variables = [{ id: 'id-1', name: '体重 (kg)' }];
  const before = loggedSettings({ outcomeVariable: 'id-1', directTable: { cells: [[12, 34]] } }, variables);
  assert.equal(before.outcomeVariable, '体重 (kg)');
  assert.doesNotMatch(JSON.stringify(before), /12/);
  assert.deepEqual(settingDifferences({ a: { b: 1, c: 2 } }, { a: { b: 1, c: 3 } }), [{ path: 'a.c', before: 2, after: 3 }]);
});

test('the log of an analysis holds what was done in it and what concerns all of them', () => {
  const log = createOperationLog();
  log.add('regression', 'click', '"Run"');
  log.add('ttests', 'click', '"Other"');
  log.add(null, 'data changed', 'revision 1 -> 2');
  const text = operationLogText({ section: 'regression', madeAt: new Date(), facts: [['App', 'x']], entries: log.of('regression') });
  assert.match(text, /"Run"/);
  assert.match(text, /revision 1 -> 2/);
  assert.doesNotMatch(text, /Other/);
});
