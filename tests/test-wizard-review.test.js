import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { furtherResults } from '../src/generated/run.js';
import { accuracyTable, crossTable, runContingency } from '../src/services/contingency.js';
import { shortNames, usedColumns } from '../src/services/result-names.js';
import { loadRStatsArea } from '../src/services/rstats-areas.js';
import { makeVariables, originalNames, readByExtension } from '../src/services/rstats-io.js';
import { buildAnalysisDataset, orderedLevels } from '../src/services/data-definitions.js';
import { fisherTestOf, simulatesFisher } from '../src/services/fisher.js';
import { constant } from '../src/services/test-wizard.js';
import { changeAnswer } from '../src/services/test-wizard/flow.js';
import { flowOf, flowSteps, withScales } from '../src/services/test-wizard/index.js';
import { flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

// Errors found by the independent review (2026-12): the expected values were calculated with R 4.5.2, not with the app.
const near = (actual, expected, tolerance = 1e-8) => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${actual} should be ${expected}`);
const repeat = (n, row) => Array.from({ length: n }, () => ({ ...row }));
async function solve(purpose, dataset, answers) {
  const flow = flowOf(purpose);
  return flowSteps(flow, { dataset, answers, rs: await flowAreas(flow) }).at(-1);
}
async function run(purpose, dataset, answers) {
  const step = await solve(purpose, dataset, answers);
  assert.equal(step.id, 'result', JSON.stringify(step));
  return { step, ...(await runOpened(step.open(step.test), withScales(dataset, answers))) };
}

test('binomial test: against the value given, not against one half', async () => {
  const dataset = { rows: [...repeat(8, { x: 'yes' }), ...repeat(32, { x: 'no' })], variables: [variable('x', 'text', 'nominal')] };
  for (const [reference, p] of [[20, 1], [35, 0.0475353270155]]) {
    near((await run('one-sample', dataset, { outcome: 'v-x', unit: 'one', level: 'yes', reference })).proportionTest.values.pValue, p);
  }
});

test('McNemar: the same result in any order of the rows, in words and in numbers', async () => {
  const words = [...repeat(30, { a: 'yes', b: 'yes' }), ...repeat(20, { a: 'no', b: 'no' }), ...repeat(15, { a: 'no', b: 'yes' }), ...repeat(3, { a: 'yes', b: 'no' }), { a: 'yes', b: null }];
  const code = (value) => (value === null ? null : Number(value === 'yes'));
  for (const [rows, type] of [[words, 'text'], [words.map((row) => ({ a: code(row.a), b: code(row.b) })), 'integer']]) {
    for (let start = 0; start < rows.length; start += 6) {
      const turned = [...rows.slice(start), ...rows.slice(0, start)];
      const dataset = { rows: turned, variables: [variable('a', type, 'nominal'), variable('b', type, 'nominal')] };
      const { values, step } = await run('groups', dataset, { outcome: 'v-a', design: 'repeated', repeated: ['v-b'], unit: 'one' });
      assert.equal(step.test, 'mcnemar');
      near(values.pValue, 0.0095218911841);
    }
  }
});

const x = [3.1, 4.2, 5.3, 2.4, 6.5, 4.6, 3.7, 5.8, 4.9, 3.05, 4.15, 6.25, 5.35, 7.45, 6.55, 4.65, 7.75, 5.85, 6.95, 8.1, 7.2, 8.3, 6.4, 9.5, 8.6, 10.7, 7.8, 9.9, 8.05, 11.1];
test('Jonckheere–Terpstra: along the confirmed order, not the alphabet or the rows; rows without a group left out', async () => {
  const levels = ['low', 'mid', 'high'];
  const rows = [...x.map((value, i) => ({ x: value, g: levels[Math.floor(i / 10)] })), { x: 5, g: null }].reverse();
  const dataset = { rows, variables: [variable('g', 'text', 'nominal'), variable('x', 'number', 'continuous')] };
  const answers = { outcome: 'v-x', design: 'groups', group: 'v-g', unit: 'one', belief: 'skewed', ordered: true };
  // The order is asked before anything is tested along it.
  assert.equal((await solve('groups', dataset, answers)).id, 'order');
  const { values, step } = await run('groups', dataset, { ...answers, 'levels.v-g': levels });
  assert.equal(step.test, 'jonckheere');
  assert.equal(values.statistic, 275);
  near(values.pValue, 1.42325068397e-07, 1e-12);
});

test('a trend along doses in numbers: by their size', async () => {
  const doses = [100, 10, 0, 50];
  const cured = { 0: 2, 10: 5, 50: 9, 100: 14 };
  const rows = doses.flatMap((dose) => Array.from({ length: 20 }, (_, i) => ({ dose, cured: i < cured[dose] ? 'yes' : 'no' })));
  const dataset = { rows, variables: [variable('dose', 'integer', 'nominal'), variable('cured', 'text', 'nominal')] };
  assert.deepEqual(orderedLevels(dataset.variables[0], doses), ['0', '10', '50', '100']);
  const { values, step } = await run('groups', dataset, { outcome: 'v-cured', design: 'groups', group: 'v-dose', unit: 'one', ordered: true });
  assert.equal(step.test, 'cochran-armitage');
  near(values.pValue, 3.60902323675e-05, 1e-12);
});

test('ordered words as the outcome: asked whether and how they are ordered', async () => {
  const words = ['severe', 'mild', 'moderate'];
  const dataset = { rows: Array.from({ length: 60 }, (_, i) => ({ pain: words[i % 3], arm: i % 2 ? 'a' : 'b' })), variables: [variable('pain', 'text', 'nominal'), variable('arm', 'text', 'nominal')] };
  assert.equal((await solve('groups', dataset, { outcome: 'v-pain' })).id, 'scale');
  assert.equal((await solve('groups', dataset, { outcome: 'v-pain', 'scale.v-pain': 'ordinal' })).id, 'levels');
  assert.equal((await solve('groups', dataset, { outcome: 'v-pain', 'scale.v-pain': 'nominal' })).id, 'design');
});

test('two groups without any overlap: a test that can be calculated', async () => {
  const y = [1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18];
  const dataset = { rows: y.map((value, i) => ({ y: value + 0.5, g: i < 8 ? 'a' : 'b' })), variables: [variable('y', 'number', 'continuous'), variable('g', 'text', 'nominal')] };
  const { step, text } = await run('groups', dataset, { outcome: 'v-y', design: 'groups', group: 'v-g', unit: 'one', belief: 'skewed' });
  assert.equal(step.test, 'mann-whitney');
  // R: wilcox.test(…)$p.value = 2 / choose(16, 8) = 0.0001554
  assert.match(text, /0\.000155/);
  assert.equal(/NaN/.test(text), false);
});

test('columns marked as not used: formulas and row filters still read the right columns', async () => {
  const rows = Array.from({ length: 80 }, (_, i) => ({ hidden: i % 2, y: 3 * (i % 10) + ((i * 7) % 5), z: i % 10, t: 1 + ((i * 11) % 23), d: i % 3 ? 1 : 0 }));
  const all = [variable('hidden', 'integer', 'nominal'), variable('y', 'number', 'continuous'), variable('z', 'integer', 'continuous'), variable('t', 'integer', 'continuous'), variable('d', 'integer', 'nominal')];
  const dataset = { id: 'one', rows, variables: all.slice(1), allVariables: all };
  assert.equal(buildAnalysisDataset({ ...dataset, rowFilter: { expression: 'hidden == 1' } }).dataset.rows.length, 40);
  const linear = await solve('regression', dataset, { outcome: 'v-y', unit: 'one', factors: ['v-z'], measure: 'amount' });
  assert.equal(linear.open('linear-regression').settings.regressionFormula, 'v2 ~ v3');
  const cox = await solve('survival', dataset, { time: 'v-t', status: 'v-d', event: '1', unit: 'one', goal: 'factors', covariates: ['v-z'] });
  assert.equal(cox.open('coxph').settings.coxFormula, 'Surv(v4, v5) ~ v3');
});

test('large tables: the p-value of Fisher’s test is simulated, the same each time, within seconds', async () => {
  const [tests, distributions] = await Promise.all([import('@numero-uno-jpn/rstats/tests'), import('@numero-uno-jpn/rstats/distributions')]);
  const large = [[60, 40, 50, 50], [40, 60, 50, 50], [50, 50, 45, 55], [55, 45, 50, 50]];
  assert.equal(simulatesFisher(large), true);
  const start = performance.now();
  const first = fisherTestOf({ tests, distributions }, large);
  assert.ok(performance.now() - start < 5000);
  assert.match(first.method, /simulated/i);
  assert.equal(fisherTestOf({ tests, distributions }, large).pValue, first.pValue);
  assert.equal(simulatesFisher([[900, 50], [30, 20]]), false);
});

test('competing events with thousands of different times: the cards come at once', async () => {
  let seed = 3;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rows = Array.from({ length: 4000 }, () => ({ t: -20 * Math.log(random()), s: ['alive', 'relapse', 'death'][Math.floor(3 * random())] }));
  const dataset = { rows, variables: [variable('t', 'number', 'continuous'), variable('s', 'text', 'nominal')] };
  const start = performance.now();
  assert.equal((await solve('survival', dataset, { time: 'v-t', status: 'v-s', event: 'relapse', censor: 'alive', unit: 'one' })).id, 'goal');
  assert.ok(performance.now() - start < 3000);
});

test('a column is not compared with itself; long columns do not overflow', () => {
  assert.equal(changeAnswer(flowOf('groups'), { outcome: 'v-a', design: 'groups', group: 'v-b' }, 'outcome', 'v-b').group, undefined);
  assert.equal(constant(Array.from({ length: 300000 }, (_, i) => i)), false);
  assert.equal(constant([2, 2, 2]), true);
});

test('sensitivity and specificity: the values of epi.tests, the positive result and the disease first', async () => {
  // R: binom.test(45, 50)$conf.int
  const rows = [...repeat(40, { index: 'neg', truth: 'no' }), ...repeat(10, { index: 'pos', truth: 'no' }), ...repeat(5, { index: 'neg', truth: 'yes' }), ...repeat(45, { index: 'pos', truth: 'yes' })];
  const crossed = crossTable(variable('index', 'text', 'nominal'), variable('truth', 'text', 'nominal'), rows);
  const table = accuracyTable(crossed, 'pos', 'yes');
  assert.deepEqual(table.counts, [[45, 10], [5, 40]]);
  const { values, expected } = runContingency(table, 'accuracy', { tests: await loadRStatsArea('tests') });
  assert.equal(expected, null);
  near(values.sensitivity.estimate, 0.9);
  near(values.specificity.estimate, 0.8);
  values.sensitivity.confInt.forEach((limit, i) => near(limit, [0.781864, 0.966725][i], 1e-5));
  assert.equal(accuracyTable(crossed, '', 'yes'), null);
});

test('the names behind v2, x and [1,] in the output', () => {
  const variables = ['pid', '年齢', 'dose', 'v3'].map((name) => ({ id: 'v-' + name, name, label: name }));
  const record = { section: 'glm', options: { glmFormula: 'v2 ~ factor(v3)' }, inputSnapshot: { dataset: { variables } }, dependencies: { columnIds: [] }, result: {} };
  assert.deepEqual(shortNames(record, 'v3x  12.3').map(({ short, name }) => [short, name]), [['v2', '年齢'], ['v3', 'dose']]);
  assert.deepEqual(usedColumns(record, ''), ['年齢', 'dose']);
  // Settings of other analyses are kept in every record; they say nothing about this one.
  for (const section of ['rs:lmer', 'contingency', 'ttests']) assert.deepEqual(shortNames({ ...record, section }, 'v3'), []);
  assert.deepEqual(shortNames({ result: { testInfo: {}, groups: ['a', 'b'] } }, '').map((item) => item.name), ['a', 'b']);
});

test('fitted models come with their p-values and intervals', async () => {
  const { glm, roc } = await loadRStatsArea('tests');
  const n = 60;
  const data = { y: Array.from({ length: n }, (_, i) => Number((i * 7) % 10 < 3 + i / 20)), x: Array.from({ length: n }, (_, i) => i % 13) };
  const [summary, interval] = await furtherResults('glm', glm('y ~ x', data, { family: 'binomial' }));
  assert.match(JSON.stringify(summary), /"pValues?"/);
  assert.match(JSON.stringify(interval), /"(lower|confInt|upper|limits|matrix)"/);
  assert.equal((await furtherResults('roc', roc(data.y, data.x))).length, 1);
  assert.deepEqual(await furtherResults('mean', 1), []);
});

test('column names are shown as they are in the file', async () => {
  const io = await import('@numero-uno-jpn/rstats/io');
  const bytes = new TextEncoder().encode('収縮期血圧(前),2回目,a b,a b\n1,2,3,4\n');
  const { result, kind } = readByExtension(io, bytes, 'csv');
  originalNames(io, bytes, 'csv', {}, result);
  assert.deepEqual(makeVariables(result, kind).map((item) => item.label), ['収縮期血圧(前)', '2回目', 'a b', 'a b.1']);
});

test('data that easily go wrong: every case ends as expected', () => {
  const script = fileURLToPath(new URL('./fixtures/wizard-traps/run.mjs', import.meta.url));
  const { status, stdout, stderr } = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.equal(status, 0, stdout.split('\n').filter((line) => /^(×|    )/.test(line)).join('\n') + stderr);
});
