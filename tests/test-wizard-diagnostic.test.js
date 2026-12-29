import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnosticFlow } from '../src/services/test-wizard/diagnostic.js';
import { compileRowExpression } from '../src/services/row-filter.js';
import { explore, flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

const N = 90;
const rows = Array.from({ length: N }, (_, i) => {
  const sick = i % 3 === 0;
  return {
    pid: i + 1, truth: sick ? 'cancer' : 'benign', d01: sick ? 1 : 0, quick: (sick ? i % 5 !== 0 : i % 7 === 0) ? 'pos' : 'neg', quick2: (sick ? i % 4 !== 0 : i % 11 === 0) ? 1 : 0,
    high: (sick ? 6 : 4) + 3 * Math.sin(i * 1.3), high2: (sick ? 5 : 4) + 3 * Math.sin(i * 2.1), low: (sick ? 3 : 5) + 3 * Math.cos(i), stage: 1 + (i * 7 + (sick ? 1 : 0)) % 4, word: ['zero', 'few', 'many'][(i * 5 + Math.floor(i / 4)) % 3],
  };
});
const dataset = {
  rows,
  variables: [variable('pid', 'integer', 'id'), variable('truth', 'factor', 'nominal', ['benign', 'cancer']), variable('d01', 'integer', 'nominal'), variable('quick', 'text', 'nominal'), variable('quick2', 'integer', 'nominal'),
    ...['high', 'high2', 'low'].map((name) => variable(name, 'number', 'continuous')), variable('stage', 'integer', 'ordinal'), variable('word', 'factor', 'ordinal', ['zero', 'few', 'many'])],
};
const column = (name, data = rows) => data.map((row) => row[name]);
const last = (rs, answers, data = dataset) => diagnosticFlow.steps({ dataset: data, answers, rs }).at(-1);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const several = { markers: [['quick'], ['quick2'], ['high'], ['low'], ['stage'], ['word'], ['high', 'high2'], ['high', 'low'], ['high', 'quick'], ['high', 'high2', 'low']] };
const options = { several, columns: { truth: ['truth', 'd01'] } };
const gaps = { ...dataset, rows: rows.map((row, i) => ({ ...row, ...(i % 13 ? {} : { truth: null, d01: null }), ...(i % 17 ? {} : { high: null, quick: null, quick2: null }) })) };

test('diagnostic: every way ends well and every analysis runs, also with empty cells', async () => {
  const rs = await flowAreas(diagnosticFlow);
  for (const data of [dataset, gaps]) {
    const { results, opened, stops } = explore(diagnosticFlow, data, rs, options);
    assert.deepEqual([...results.keys()].sort(), ['diagnostic-2x2', 'roc', 'roc-delong']);
    assert.ok(stops.length);
    for (const [name, analysis] of opened) { const result = await runOpened(analysis, data); assert.ok(result.values && result.text, name); }
  }
});

test('diagnostic: the 2 × 2 table is the right way round', async () => {
  const rs = await flowAreas(diagnosticFlow);
  const base = { truth: 'v-truth', markers: ['v-quick'], unit: 'one' };
  const share = (sick, result) => { const group = rows.filter((row) => row.truth === sick); return Number(((100 * group.filter((row) => row.quick === result).length) / group.length).toFixed(1)); };
  const lines = (answers) => Object.fromEntries(last(rs, { ...base, ...answers }).lines.map((line) => [line.key, line.params]));
  const given = lines({ disease: 'cancer', positive: 'pos', sampling: 'together' });
  assert.equal(given.diagnosticSensitivity.value, share('cancer', 'pos'));
  assert.equal(given.diagnosticSpecificity.value, share('benign', 'neg'));
  const positives = rows.filter((row) => row.quick === 'pos');
  assert.equal(given.diagnosticPpv.value, Number(((100 * positives.filter((row) => row.truth === 'cancer').length) / positives.length).toFixed(1)));
  assert.notEqual(given.diagnosticSensitivity.value, given.diagnosticSpecificity.value);
  const other = lines({ disease: 'benign', positive: 'neg', sampling: 'together' });
  assert.equal(other.diagnosticSensitivity.value, given.diagnosticSpecificity.value);
  // Collected separately: no predictive values.
  for (const sampling of ['separate', 'unsure']) {
    const step = last(rs, { ...base, disease: 'cancer', positive: 'pos', sampling });
    assert.ok(!step.lines.some((line) => ['diagnosticPpv', 'diagnosticNpv'].includes(line.key)));
    assert.ok(step.limits.some((limit) => limit.key === 'diagnosticLimitNoPredictive'));
  }
  // The analysis opened shows percentages of its columns: the disease must be in the columns.
  const { contingency } = await runOpened(last(rs, { ...base, disease: 'cancer', positive: 'pos', sampling: 'together' }).open(), dataset);
  const [i, j] = [contingency.rows.indexOf('pos'), contingency.columns.indexOf('cancer')];
  const total = contingency.counts.reduce((sum, row) => sum + row[j], 0);
  assert.equal(Number(((100 * contingency.counts[i][j]) / total).toFixed(1)), given.diagnosticSensitivity.value);
});

test('diagnostic: ROC curves with the disease and the direction chosen', async () => {
  const rs = await flowAreas(diagnosticFlow);
  const t = rs.tests;
  const base = { truth: 'v-truth', disease: 'cancer', unit: 'one', sampling: 'together' };
  const one = async (answers) => { const step = last(rs, { ...base, ...answers }); return { step, values: (await runOpened(step.open(), dataset)).values }; };
  // AUC counted from its meaning.
  const wins = (name, better) => { const [sick, well] = ['cancer', 'benign'].map((level) => rows.filter((row) => row.truth === level).map((row) => row[name])); return sick.flatMap((a) => well.map((b) => (a === b ? 0.5 : better(a, b) ? 1 : 0))).reduce((sum, value) => sum + value, 0) / (sick.length * well.length); };
  const high = await one({ markers: ['v-high'], direction: '<' });
  near(high.values.auc, wins('high', (a, b) => a > b));
  near(high.step.lines[0].params.value, high.values.auc);
  assert.ok(high.values.auc > 0.5);
  const low = await one({ markers: ['v-low'], direction: '>' });
  near(low.values.auc, wins('low', (a, b) => a < b));
  assert.ok(low.values.auc > 0.5);
  // "benign" sorts before "cancer": with the disease first in that order, the form is given the other direction.
  const swapped = await one({ disease: 'benign', markers: ['v-high'], direction: '>' });
  near(swapped.values.auc, high.values.auc);
  near(swapped.step.lines[0].params.value, high.values.auc);
  const swappedTwo = await one({ disease: 'benign', markers: ['v-high', 'v-high2'], direction: '>', direction2: '>' });
  near(swappedTwo.values.pValue, t.rocTest(column('d01'), column('high'), column('high2'), { levels: [0, 1], direction: '<', paired: true }).pValue);
  near(swappedTwo.values.estimate[1], wins('high2', (a, b) => a > b));
  near((await one({ truth: 'v-d01', disease: '1', markers: ['v-high'], direction: '<' })).values.auc, high.values.auc);
  const two = await one({ markers: ['v-high', 'v-high2'], direction: '<', direction2: '<' });
  near(two.values.pValue, t.rocTest(column('d01'), column('high'), column('high2'), { levels: [0, 1], direction: '<', paired: true }).pValue);
  near(two.values.estimate[0], high.values.auc);
  assert.match(two.values.method, /correlated/);

  const opposite = last(rs, { ...base, markers: ['v-high', 'v-low'], direction: '<', direction2: '>' });
  assert.equal(opposite.id, 'stop');
  assert.equal(compileRowExpression(opposite.items[0].text.params.expression, dataset.variables).value({ low: 3 }), -3);
  assert.equal(last(rs, opposite.go[1].answers).test, 'roc');
  near((await runOpened(last(rs, opposite.go[1].answers).open(), dataset)).values.auc, low.values.auc);
  const words = last(rs, { ...base, markers: ['v-word'] });
  assert.deepEqual(['zero', 'few', 'many', null].map((word) => compileRowExpression(words.items[0].text.params.expression, dataset.variables).value({ word })), [1, 2, 3, null]);
});

test('diagnostic: odd data do not break it', async () => {
  const rs = await flowAreas(diagnosticFlow);
  const changed = (change) => ({ ...dataset, rows: rows.slice(0, 12).map((row, i) => Object.fromEntries(Object.entries(row).map(([name, value]) => [name, change(value, name, i)]))) });
  for (const data of [{ rows: [], variables: [] }, { rows: [], variables: dataset.variables }, { rows: rows.slice(0, 1), variables: dataset.variables }, changed(() => null), changed(() => 1), changed((value, name, i) => (name === 'truth' ? (i ? 'benign' : 'cancer') : value)), changed((value, name, i) => (name === 'truth' || i % 4 ? value : null)), changed((value, name) => (name === 'truth' || name === 'quick' ? value : null))]) explore(diagnosticFlow, data, rs, {});
});

test('diagnostic: the people left out for an empty test are counted', async () => {
  const rs = await flowAreas(diagnosticFlow);
  const leftOut = (steps, id) => steps.find((step) => step.id === id).items.flatMap((item) => item.lines ?? []).filter((line) => line.key === 'regressionSeeMissing').map((line) => line.params.count);
  const answers = { truth: 'v-truth', disease: 'cancer', markers: ['v-high'] };
  const data = { ...dataset, rows: rows.map((row, i) => (i < 4 ? { ...row, high: null } : row)) };
  assert.deepEqual(leftOut(diagnosticFlow.steps({ dataset: data, rs, answers }), 'unit'), [4]);
  assert.deepEqual(leftOut(diagnosticFlow.steps({ dataset, rs, answers }), 'unit'), []);
});
