import test from 'node:test';
import assert from 'node:assert/strict';
import { formulaColumns, missingInFormula, rewriteSettings, savedFormulaColumns, usedFormulaColumns, withoutMissingColumns } from '../src/services/formula-columns.js';

const data = (names, prefix = '') => ({ id: 'd', rows: [], variables: names.map((name) => ({ id: prefix + name, name })) });
const NAMES = ['Subject', 'Group', 'Age', 'Score', 'a5', 'a6', 'a7', 'a8', 'a9', 'Ten'];
const from = formulaColumns(data(NAMES));

test('names change all at once: v1 and v2 change places, v1 is not part of v10; functions and quoted texts stay', () => {
  const to = formulaColumns(data(['Group', 'Subject', 'Ten', 'Age', 'Score']));
  const next = rewriteSettings({ glmFormula: 'v1 ~ v2*factor(v10) + I(v4^2) + log(v3) + v3(v4) + `v1` + relevel(v2, ref = "v1")' }, { from, to, section: 'glm' });
  assert.equal(next.glmFormula, 'v2 ~ v1*factor(v3) + I(v5^2) + log(v4) + v3(v5) + `v1` + relevel(v1, ref = "v1")');
});

test('settings kept by the names in a formula change with it', () => {
  const to = formulaColumns(data(['Group', 'Subject', 'Age', 'Score']));
  const next = rewriteSettings({
    glmFormula: 'v4 ~ v2', glmLevels: '{"v2":["v1","B"]}', ordinalPlotAt: '{"v1":60}', regressionFormula: '',
    regressionEmmAdvancedOptionsJson: '{"at":{"v1":[1,2]},"by":"v2","level":0.9}',
    generatedForms: { 'rs:lm': { formula: 'Score ~ Age + a5', values: {} } },
  }, { from, to, section: 'glm' });
  assert.deepEqual(next, {
    glmFormula: 'v4 ~ v1', glmLevels: '{"v1":["v1","B"]}', ordinalPlotAt: '{"v2":60}', regressionFormula: '',
    regressionEmmAdvancedOptionsJson: '{"at":{"v2":[1,2]},"by":"v1","level":0.9}',
    generatedForms: { 'rs:lm': { formula: 'Score ~ Age + «a5»', values: {} } },
  });
});

test('a column that is not there is marked, stops the calculation, and comes back with the column', () => {
  const without = formulaColumns(data(NAMES.filter((name) => name !== 'Age')));
  const marked = rewriteSettings({ glmFormula: 'v4 ~ v3 + v5', glmLevels: '{"v3":["a"],"v4":["b"]}' }, { from, to: without, section: 'glm' });
  assert.equal(marked.glmFormula, 'v3 ~ «Age» + v4');
  assert.deepEqual(missingInFormula('glm', marked), ['Age']);
  assert.deepEqual(missingInFormula('coxph', marked), []);
  assert.equal(withoutMissingColumns(marked).glmLevels, '{"v3":["b"]}');
  assert.equal(rewriteSettings(marked, { from: without, to: from }).glmFormula, 'v4 ~ v3 + v5');
});

test('a position that nothing is known about is marked in the analysis itself; settings of others with one are left out', () => {
  const next = rewriteSettings({ glmFormula: 'v4 ~ v3', coxFormula: 'Surv(v5, v6) ~ v3' }, { from: [], to: from, section: 'glm' });
  assert.deepEqual(next, { glmFormula: '«v4» ~ «v3»' });
});

test('other data: the columns of the same names, or those chosen for the columns of the card', () => {
  const to = formulaColumns(data(['Age', 'Score', 'Other'], 'new-'));
  assert.equal(rewriteSettings({ glmFormula: 'v4 ~ v3 + v2' }, { from, to, section: 'glm' }).glmFormula, 'v2 ~ v1 + «Group»');
  const next = rewriteSettings({ glmFormula: 'v4 ~ v3' }, { from, to, mapping: new Map([['Score', 'new-Score'], ['Age', 'new-Other']]), section: 'glm' });
  assert.equal(next.glmFormula, 'v2 ~ v3');
});

test('what a card keeps, and where the columns of a card without it are found', () => {
  const used = usedFormulaColumns({ glmFormula: 'v10 ~ v3' }, from);
  assert.deepEqual(used.map(({ id }) => id), ['Age', 'Ten']);
  assert.deepEqual(savedFormulaColumns({ formulaColumns: used }), used);
  const snapshot = { dependencies: {}, dataset: { ...data(['Age', 'Score']), columnPositions: { Age: 3, Score: 4 } } };
  assert.deepEqual(savedFormulaColumns({ inputSnapshot: snapshot }).map(({ id, alias }) => [id, alias]), [['Age', 'v3'], ['Score', 'v4']]);
  assert.deepEqual(savedFormulaColumns({ datasetVersion: 'k', inputSnapshot: snapshot }, { k: { dataset: data(NAMES) } }).length, NAMES.length);
  // A version with some of its columns left says nothing about the positions.
  assert.deepEqual(savedFormulaColumns({ datasetVersion: 'k' }, { k: { reduced: true, dataset: data(['Age']) } }), []);
  const { columnPositions: _positions, ...old } = snapshot.dataset;
  assert.deepEqual(savedFormulaColumns({ inputSnapshot: { dependencies: {}, dataset: old } }), []);
});
