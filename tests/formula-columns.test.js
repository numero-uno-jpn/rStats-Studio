import test from 'node:test';
import assert from 'node:assert/strict';
import { formulaColumns, missingInFormula, rewriteSettings, savedFormulaColumns, usedFormulaColumns, withoutMissingColumns } from '../src/services/formula-columns.js';

const data = (names, prefix = '') => ({ id: 'd', rows: [], variables: names.map((name) => ({ id: prefix + name, name })) });
const NAMES = ['Group', 'Age', 'Score', '体重 (kg)', '体重 [kg]', 'v3'];
const from = formulaColumns(data(NAMES));
/** The same columns (by their IDs) with other names. */
const renamed = (names) => formulaColumns({ variables: NAMES.map((id) => ({ id, name: names[id] ?? id })) });

test('the order of the columns does not matter', () => {
  const settings = { glmFormula: 'Score ~ Age + 体重_x20__x28_kg_x29_', glmLevels: '{"Group":["b","a"]}' };
  assert.deepEqual(rewriteSettings(settings, { from, to: formulaColumns(data([...NAMES].reverse())) }), settings);
});

test('names change all at once, also when two change places; functions and quoted texts stay', () => {
  const to = renamed({ Age: 'Score', Score: 'Age', '体重 (kg)': '体重 [kg]', '体重 [kg]': '体重 (kg)', v3: 'log' });
  const next = rewriteSettings({ glmFormula: 'Age ~ Score*factor(v3) + I(体重_x20__x28_kg_x29_^2) + log(体重_x20__x5b_kg_x5d_) + relevel(Group, ref = "Age")' }, { from, to });
  assert.equal(next.glmFormula, 'Score ~ Age*factor(log) + I(体重_x20__x5b_kg_x5d_^2) + log(体重_x20__x28_kg_x29_) + relevel(Group, ref = "Age")');
});

test('settings kept by the names in a formula change with it', () => {
  const to = renamed({ Age: 'Years', Group: 'Arm' });
  assert.deepEqual(rewriteSettings({
    glmFormula: 'Score ~ Group', glmLevels: '{"Group":["Age","B"]}', ordinalPlotAt: '{"Age":60}', regressionFormula: '',
    regressionEmmAdvancedOptionsJson: '{"at":{"Age":[1,2]},"by":"Group","level":0.9}',
    generatedForms: { 'rs:lm': { formula: 'Score ~ Age', values: {} } },
  }, { from, to }), {
    glmFormula: 'Score ~ Arm', glmLevels: '{"Arm":["Age","B"]}', ordinalPlotAt: '{"Years":60}', regressionFormula: '',
    regressionEmmAdvancedOptionsJson: '{"at":{"Years":[1,2]},"by":"Arm","level":0.9}',
    generatedForms: { 'rs:lm': { formula: 'Score ~ Years', values: {} } },
  });
});

test('a column that is not there is marked, stops the calculation, and comes back with the column', () => {
  const without = formulaColumns(data(NAMES.filter((name) => name !== 'Age')));
  const marked = rewriteSettings({ glmFormula: 'Score ~ Age + v3', glmLevels: '{"Age":["a"],"Group":["b"]}' }, { from, to: without });
  assert.equal(marked.glmFormula, 'Score ~ «Age» + v3');
  assert.deepEqual(missingInFormula('glm', marked), ['Age']);
  assert.deepEqual(missingInFormula('coxph', marked), []);
  assert.equal(withoutMissingColumns(marked).glmLevels, '{"Group":["b"]}');
  assert.equal(rewriteSettings(marked, { from: without, to: from }).glmFormula, 'Score ~ Age + v3');
});

test('other data: the columns of the same names, or those chosen for the columns of the card', () => {
  const to = formulaColumns(data(['Age', 'Score', 'Other'], 'new-'));
  assert.equal(rewriteSettings({ glmFormula: 'Score ~ Age + Group' }, { from, to }).glmFormula, 'Score ~ Age + «Group»');
  const next = rewriteSettings({ glmFormula: 'Score ~ Age' }, { from, to, mapping: new Map([['Score', 'new-Score'], ['Age', 'new-Other']]) });
  assert.equal(next.glmFormula, 'Score ~ Other');
});

test('what a card keeps of the columns of its formula', () => {
  const used = usedFormulaColumns({ glmFormula: 'v3 ~ Age' }, from);
  assert.deepEqual(used.map(({ id }) => id), ['Age', 'v3']);
  assert.deepEqual(savedFormulaColumns({ formulaColumns: used }), used);
});

test('the names typed in the other fields of a generated form change too, and choices stay', () => {
  const form = (values) => ({ generatedForms: { 'rs:add1': { values } } });
  const valuesIn = (options) => options.generatedForms['rs:add1'].values;
  const values = {
    'options.scope': '~ Age + `体重 (kg)` + log(v3)', 'options.by': 'Group', specs: ['Age', '体重 (kg)'], 'options.at': { Age: [40, 50] },
    'options.scale': 'Age', 'options.title': 'Age by Group', x: { column: 'Age' }, 'options.random': '~ 1 | Group',
  };
  const to = renamed({ Age: '年齢 (歳)', Group: 'Arm', '体重 (kg)': 'weight', v3: 'Age' });
  const next = rewriteSettings(form(values), { from, to });
  assert.deepEqual(valuesIn(next), {
    'options.scope': '~ `年齢 (歳)` + weight + log(Age)', 'options.by': 'Arm', specs: ['年齢 (歳)', 'weight'], 'options.at': { '年齢 (歳)': [40, 50] },
    'options.scale': 'Age', 'options.title': 'Age by Group', x: { column: 'Age' }, 'options.random': '~ 1 | Arm',
  });
  assert.deepEqual(rewriteSettings(next, { from: to, to: from }), { generatedForms: { 'rs:add1': { values: { ...values, 'options.scope': '~ Age + `体重 (kg)` + log(v3)' } } } });
  assert.deepEqual(usedFormulaColumns(form(values), from).map(({ id }) => id), ['Group', 'Age', '体重 (kg)', 'v3']);

  const without = formulaColumns(data(NAMES.filter((name) => !['Age', '体重 (kg)'].includes(name))));
  const marked = rewriteSettings(form(values), { from, to: without });
  assert.equal(valuesIn(marked)['options.scope'], '~ «Age» + «体重 (kg)» + log(v3)');
  assert.deepEqual(missingInFormula('rs:add1', marked).sort(), ['Age', '体重 (kg)']);
  assert.deepEqual(rewriteSettings(marked, { from: without, to: from }), form(values));
});
