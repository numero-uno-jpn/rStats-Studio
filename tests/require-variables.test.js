import test from 'node:test';
import assert from 'node:assert/strict';
import { AnalysisInputError, variableChecks } from '../src/analyses/require-variables.js';
import { isRStatsError, loadRStatsArea } from '../src/services/rstats-areas.js';

const dataset = {
  variables: [
    { id: 'score', name: 'Score', type: 'number', label: 'Outcome score' },
    { id: 'age', name: 'Age', type: 'integer' },
    { id: 'group', name: 'Group', type: 'factor', label: 'Treatment group' },
  ],
  rows: [],
};
const labels = { dependent: 'Dependent variable', pairedWith: 'Paired with', group: 'Group' };

function checks(options, executionLocale = 'en') {
  return variableChecks({ executionDataset: dataset, getOption: (key) => options[key], t: (key) => labels[key] ?? key, executionLocale });
}

function failure(fn) {
  try { fn(); } catch (error) { assert.ok(error instanceof AnalysisInputError); return error.message; }
  assert.fail('expected an AnalysisInputError');
}

test('returns the chosen column when it fits', () => {
  assert.equal(checks({ outcomeVariable: 'age' }).variable('outcomeVariable', 'dependent', { numeric: true }).id, 'age');
});

test('a missing column names the field and asks for a numeric column', () => {
  assert.equal(failure(() => checks({}).variable('outcomeVariable', 'dependent', { numeric: true })),
    'No column is selected for “Dependent variable”. Choose a numeric column in the “Dependent variable” list.');
  // A column that no longer exists counts as not selected.
  assert.match(failure(() => checks({ outcomeVariable: 'gone' }).variable('outcomeVariable', 'dependent')), /No column is selected/);
});

test('a non-numeric column names the field and the column and says how to convert it', () => {
  const message = failure(() => checks({ outcomeVariable: 'group' }).variable('outcomeVariable', 'dependent', { numeric: true }));
  assert.match(message, /“Treatment group”, selected for “Dependent variable”, is not a numeric column/);
  assert.match(message, /right-click menu/);
});

test('the same column in two fields is reported with both fields', () => {
  const check = checks({ outcomeVariable: 'score', pairedVariable: 'score' });
  check.variable('outcomeVariable', 'dependent', { numeric: true });
  assert.equal(failure(() => check.variable('pairedVariable', 'pairedWith', { numeric: true })),
    '“Dependent variable” and “Paired with” use the same column, “Outcome score”. Choose a different column for one of them.');
});

test('an optional field may stay empty', () => {
  assert.equal(checks({}).variable('regressionWeights', 'regressionWeights', { numeric: true, optional: true }), null);
});

test('group counts', () => {
  const check = checks({});
  const group = dataset.variables[2];
  assert.match(failure(() => check.groups(group, 'group', ['a', 'b', 'c'], 'exactlyTwo')), /has 3 groups in the rows used, but this analysis compares exactly two/);
  assert.match(failure(() => check.groups(group, 'group', ['a'], 'atLeastTwo')), /has 1 group\(s\)/);
  check.groups(group, 'group', ['a', 'b'], 'exactlyTwo');
  check.groups(group, 'group', ['a', 'b', 'c'], 'atLeastTwo');
});

test('messages follow the run locale', () => {
  assert.equal(failure(() => checks({}, 'ja').variable('outcomeVariable', 'dependent', { numeric: true })),
    '「Dependent variable」の列が選ばれていません。「Dependent variable」の一覧から数値の列を選んでください。');
});

test('errors raised inside rStats.js are recognised; other errors are not', async () => {
  const tests = await loadRStatsArea('tests');
  let thrown;
  try { tests.tTest([1]); } catch (error) { thrown = error; }
  assert.ok(thrown, 'tTest with one value throws');
  assert.equal(isRStatsError(thrown), true);
  assert.equal(isRStatsError(new Error('Studio')), false);
  assert.equal(isRStatsError(new AnalysisInputError('Studio')), false);
});
