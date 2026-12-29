import test from 'node:test';
import assert from 'node:assert/strict';
import { relationshipTexts } from '../src/i18n/test-wizard/relationship.js';
import { groupsFlow } from '../src/services/test-wizard/groups.js';
import { regressionFlow } from '../src/services/test-wizard/regression.js';
import { describePattern, relationshipFlow } from '../src/services/test-wizard/relationship.js';
import { explore, flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

const rows = Array.from({ length: 60 }, (_, i) => {
  const x = 50 + Math.sin(i * 1.7) * 10;
  return {
    pid: i + 1, x, y: x * 0.6 + Math.sin(i * 2.9) * 4, u: (x - 50) ** 2 / 10 + Math.sin(i * 2.9), grade: 1 + (i * 7) % 5, stage: ['I', 'II', 'III'][(i * 5) % 3], pain: ['none', 'mild', 'severe'][(i * 7 + (i % 4 ? 0 : 1)) % 3],
    sex: i % 2 ? 'm' : 'f', cured: (i * 7) % 5 < 2 ? 'yes' : 'no', blood: ['A', 'B', 'O'][(i * 11) % 3], ward: ['n', 's', 'e'][(i * 5 + (i % 7 ? 0 : 1)) % 3],
  };
});
const variables = [
  variable('pid', 'integer', 'id'), variable('x', 'number', 'continuous'), variable('y', 'number', 'continuous'), variable('u', 'number', 'continuous'), variable('grade', 'integer', 'ordinal'),
  variable('stage', 'factor', 'ordinal', ['I', 'II', 'III']), variable('pain', 'factor', 'ordinal', ['none', 'mild', 'severe']), variable('sex', 'factor', 'nominal', ['f', 'm']),
  variable('cured', 'factor', 'nominal', ['yes', 'no']), variable('blood', 'factor', 'nominal'), variable('ward', 'factor', 'nominal'),
];
const dataset = { rows, variables };
const column = (name) => rows.map((row) => row[name]);
const last = (rs, answers, data = dataset) => relationshipFlow.steps({ dataset: data, rs, answers }).at(-1);

test('every way ends well, and every analysis it opens runs', async () => {
  const rs = await flowAreas(relationshipFlow);
  const { results, stops, opened } = explore(relationshipFlow, dataset, rs);
  assert.deepEqual([...results.keys()].sort(), ['chisq', 'cochran-armitage', 'curve', 'jonckheere', 'linear-by-linear', 'n-1-chisq', 'pearson', 'spearman']);
  assert.ok(stops.length);
  for (const [name, analysis] of opened) assert.ok((await runOpened(analysis, dataset)).values, name);
});

test('the analyses give the values of rStats.js', async () => {
  const rs = await flowAreas(relationshipFlow);
  const run = (answers, test) => runOpened(last(rs, answers).open(test), dataset);
  const numbers = { first: 'v-x', second: 'v-y', unit: 'one', pattern: 'line' };
  assert.equal(last(rs, numbers).test, 'pearson');
  for (const method of ['pearson', 'spearman', 'kendall']) assert.equal((await run(numbers, method)).values.pValue, rs.tests.corTest(column('x'), column('y'), { method }).pValue);
  const curve = await run({ first: 'v-x', second: 'v-u', unit: 'one', pattern: 'turn' }, 'curve');
  assert.ok(curve.values.rSquared > 0.8);
  const words = last(rs, { first: 'v-x', second: 'v-stage', unit: 'one', 'levels.v-stage': ['I', 'II', 'III'] });
  assert.equal(words.test, 'jonckheere');
  assert.equal((await runOpened(words.open('jonckheere'), dataset)).values.pValue, rs.tests.jonckheereTest(column('x'), column('stage'), { levels: ['I', 'II', 'III'] }).pValue);
});

test('two categories get the test that comparing groups recommends', async () => {
  const rs = await flowAreas(relationshipFlow);
  for (const [first, second] of [['v-sex', 'v-cured'], ['v-blood', 'v-ward'], ['v-cured', 'v-blood']]) {
    for (const ordered of [true, false]) {
      const confirmed = ordered ? { [`levels.${second}`]: [...new Set(column(second.slice(2)))] } : {};
      const here = last(rs, { first, second, unit: 'one', ordered, ...confirmed });
      const there = groupsFlow.steps({ dataset, rs, answers: { outcome: first, design: 'groups', group: second, unit: 'one', ordered, ...confirmed } }).at(-1);
      assert.equal(here.test, there.test);
      assert.deepEqual(here.open(here.test), there.open(there.test));
    }
  }
});

test('a number with a category goes on to the comparison of groups, whichever comes first', async () => {
  const rs = await flowAreas(relationshipFlow);
  for (const answers of [{ first: 'v-x', second: 'v-sex' }, { first: 'v-sex', second: 'v-x' }]) {
    const step = last(rs, answers);
    assert.deepEqual(step.go[0].answers, { outcome: 'v-x', design: 'groups', group: 'v-sex' });
    assert.equal(groupsFlow.steps({ dataset, rs, answers: step.go[0].answers }).at(-1).id, 'unit');
  }
  // Several rows per person: on to the regression with the two columns, whose model runs.
  const many = { rows: rows.map((row, i) => ({ ...row, pid: 1 + Math.floor(i / 3) })), variables };
  for (const [first, second, fn] of [['v-x', 'v-y', 'linear-mixed'], ['v-grade', 'v-x', 'linear-mixed'], ['v-sex', 'v-cured', 'logistic-mixed']]) {
    const step = last(rs, { first, second, unit: 'many' }, many);
    const { purpose, answers } = step.go[0];
    assert.equal(purpose, 'regression');
    assert.equal(answers.person, 'v-pid');
    const result = regressionFlow.steps({ dataset: many, rs, answers: { ...answers, measure: 'amount', event: 'yes', complete: 'yes' } }).at(-1);
    assert.equal(result.test, fn);
    assert.ok((await runOpened(result.open(fn), many)).values);
  }
});

test('what the plot shows, and what "not sure" makes of it', async () => {
  const rs = await flowAreas(relationshipFlow);
  const x = Array.from({ length: 80 }, (_, i) => i / 8);
  const noise = x.map((_, i) => Math.sin(i * 12.9) / 4);
  const form = (f) => describePattern(rs, x, x.map((value, i) => f(value) + noise[i]));
  assert.deepEqual([form((v) => v).form, form((v) => -v).form, form((v) => (v - 5) ** 2).form, form(() => 0).form], ['up', 'down', 'turn', 'none']);
  assert.equal(form((v) => v).bent, false);
  assert.equal(form((v) => Math.exp(v)).bent, true);
  assert.equal(form((v) => (v === 5 ? 500 : v)).distant, 1);
  const unsure = (f) => {
    const data = { rows: x.map((value, i) => ({ a: value, b: f(value) + noise[i] })), variables: [variable('a', 'number', 'continuous'), variable('b', 'number', 'continuous')] };
    return last(rs, { first: 'v-a', second: 'v-b', unit: 'one', pattern: 'unsure' }, data).test;
  };
  assert.deepEqual([unsure((v) => v), unsure((v) => Math.exp(v)), unsure((v) => (v - 5) ** 2)], ['pearson', 'spearman', 'curve']);
});

test('odd data do not throw', async () => {
  const rs = await flowAreas(relationshipFlow);
  const blank = rows.map((row) => Object.fromEntries(Object.keys(row).map((key) => [key, null])));
  const same = rows.map((row) => ({ ...row, x: 1, y: 1 }));
  const apart = rows.map((row, i) => ({ ...row, x: i % 2 ? row.x : null, y: i % 2 ? null : row.y }));
  const flat = rows.map((row, i) => ({ ...row, x: i < 30 ? 1 : null, y: i }));
  for (const data of [[], blank, same, apart, flat, rows.slice(0, 3), rows.slice(0, 5)]) {
    for (const first of ['v-x', 'v-sex', 'v-stage', undefined]) for (const second of ['v-y', 'v-cured', 'v-pain', undefined]) for (const pattern of ['unsure', undefined]) {
      assert.ok(relationshipFlow.steps({ dataset: { rows: data, variables }, rs, answers: { first, second, unit: 'one', pattern, order: 'right' } }).length);
    }
  }
  assert.equal(relationshipFlow.steps({ dataset: { rows: [], variables: [] }, rs, answers: {} }).length, 1);
});

test('the words: 8 languages with the same params, translated', () => {
  for (const [key, list] of Object.entries(relationshipTexts)) {
    assert.ok(key.startsWith('relationship') || key.startsWith('testWizardTest.'), key);
    assert.equal(list.length, 8, key);
    const params = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const text of list) { assert.ok(text.trim(), key); assert.equal(params(text), params(list[0]), `${key}: ${text}`); }
    assert.notEqual(list[0], list[1], key);
    assert.doesNotMatch(list[1], /[（）：]/, key);
  }
});

test('the rows left out for an empty cell are counted', async () => {
  const rs = await flowAreas(relationshipFlow);
  const leftOut = (steps, id) => steps.find((step) => step.id === id).items.flatMap((item) => item.lines ?? []).filter((line) => line.key === 'regressionSeeMissing').map((line) => line.params.count);
  const answers = { first: 'v-x', second: 'v-y' };
  const data = { ...dataset, rows: rows.map((row, i) => (i < 3 ? { ...row, y: null } : i === 3 ? { ...row, x: null, y: null } : row)) };
  assert.deepEqual(leftOut(relationshipFlow.steps({ dataset: data, rs, answers }), 'unit'), [3]);
  assert.deepEqual(leftOut(relationshipFlow.steps({ dataset, rs, answers }), 'unit'), []);
});
