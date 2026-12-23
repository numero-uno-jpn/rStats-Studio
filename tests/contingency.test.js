import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRStats } from '../src/services/rstats.js';
import { run } from '../src/analyses/contingency/run.js';
import { run as groupRun } from '../src/analyses/group-comparison/run.js';
import { contingencyProblem, crossTable } from '../src/services/contingency.js';
import { createTranslator } from '../src/i18n/messages.js';

const api = await loadRStats();
const T = api.tests;
const t = createTranslator('en');

function dataset(counts, rowLevels, columnLevels) {
  const rows = [];
  counts.forEach((line, i) => line.forEach((count, j) => { for (let k = 0; k < count; k += 1) rows.push({ outcome: rowLevels[i], arm: columnLevels[j] }); }));
  rows.push({ outcome: null, arm: columnLevels[0] }, { outcome: rowLevels[0], arm: '' });
  // The stored order of the rows is not that of the levels.
  return { rows: rows.reverse(), variables: [
    { id: 'o', name: 'outcome', type: 'factor', role: 'nominal', levels: rowLevels },
    { id: 'a', name: 'arm', type: 'factor', role: 'ordinal', levels: columnLevels }] };
}
const execute = (data, contingencyTest, extra = {}) => {
  const options = { contingencyRowVariable: 'o', contingencyColumnVariable: 'a', contingencyTest, ...extra };
  return run({ api, executionDataset: data, executionLocale: 'en', getOption: (key) => options[key], t });
};

test('2 × 2: every test is the rStats.js one on the counts, in the order of the levels; missing pairs are left out', async () => {
  const counts = [[12, 5], [7, 9]];
  const data = dataset(counts, ['yes', 'no'], ['drug', 'placebo']);
  const direct = {
    'n-1-chisq': T.chisqTest(counts, { nMinus1: true }), chisq: T.chisqTest(counts, { correct: false }), 'chisq-yates': T.chisqTest(counts, { correct: true }),
    fisher: T.fisherTest(counts), 'fisher-midp': T.fisherTest(counts, { midp: true }), // Its two groups are the rows of rStats.js: the columns here (R: exact.test(m, method = "boschloo", cond.row = FALSE)).
    boschloo: T.boschlooTest([[12, 7], [5, 9]]),
  };
  for (const [name, expected] of Object.entries(direct)) {
    const result = await execute(data, name);
    assert.equal(result.values.pValue, expected.pValue, name);
    assert.deepEqual(result.contingency.counts, counts);
    assert.equal(result.contingency.missing, 2);
    assert.ok(api.formatResult(result.values, 'ja'), name);
  }
  assert.equal((await execute(data, 'auto')).contingency.test, 'n-1-chisq');
});

test('automatic: Fisher where the expected counts are too small, else the chi-squared test', async () => {
  assert.equal((await execute(dataset([[0, 1], [9, 9]], ['yes', 'no'], ['a', 'b']), 'auto')).contingency.test, 'fisher');
  assert.equal((await execute(dataset([[20, 25, 30], [30, 25, 20]], ['yes', 'no'], ['a', 'b', 'c']), 'auto')).contingency.test, 'chisq');
  const small = [[50, 4, 2], [950, 26, 8]];
  const result = await execute(dataset(small, ['yes', 'no'], ['a', 'b', 'c']), 'auto');
  assert.equal(result.contingency.test, 'fisher');
  assert.equal(result.values.pValue, T.fisherTest(small).pValue);
});

test('trend tests: along the ordered groups or the ordered outcome', async () => {
  const counts = [[3, 6, 11], [17, 14, 9]];
  const along = T.propTrendTest([3, 6, 11], [20, 20, 20], [1, 2, 3]).pValue;
  assert.equal((await execute(dataset(counts, ['yes', 'no'], ['low', 'mid', 'high']), 'cochran-armitage')).values.pValue, along);
  const turned = [[3, 17], [6, 14], [11, 9]];
  assert.equal((await execute(dataset(turned, ['low', 'mid', 'high'], ['a', 'b']), 'cochran-armitage')).values.pValue, along);
  const square = [[8, 4, 2], [5, 6, 5], [2, 4, 9]];
  assert.equal((await execute(dataset(square, ['1', '2', '3'], ['a', 'b', 'c']), 'linear-by-linear')).values.pValue, T.lblTest(square).pValue);
});

test('a test that does not suit the table is refused in words', async () => {
  const data = dataset([[3, 6, 11], [17, 14, 9]], ['yes', 'no'], ['a', 'b', 'c']);
  await assert.rejects(execute(data, 'boschloo'), /only for 2 × 2/);
  await assert.rejects(execute(data, 'auto', { contingencyColumnVariable: 'o' }), /./);
  const [outcome, arm] = data.variables;
  assert.equal(contingencyProblem('auto', crossTable(outcome, arm, [{ outcome: 'yes', arm: 'a' }])), 'contingencyNeedTwo');
  assert.equal(contingencyProblem('cochran-armitage', { rows: ['1', '2', '3'], columns: ['a', 'b', 'c'] }), 'contingencyTrendShape');
});

test('nonparametric: Brunner–Munzel for two groups, ordinal words by their order, Wilcoxon when nothing is saved', async () => {
  const levels = ['low', 'mid', 'high'];
  const data = { variables: [
    { id: 's', name: 'score', type: 'number', role: 'continuous' }, { id: 'w', name: 'words', type: 'factor', role: 'ordinal', levels },
    { id: 'g', name: 'arm', type: 'factor', role: 'nominal', levels: ['b', 'a'] }],
  rows: [1, 2, 2, 3, 1, 2, 3, 3, 3, 2].map((score, i) => ({ score, words: levels[score - 1], arm: i < 5 ? 'a' : 'b' })) };
  const base = { groupVariable: 'g', nonparametricAlternative: 'two.sided', nonparametricMu: 0, nonparametricExact: 'auto', nonparametricCorrect: 'true', nonparametricConfInt: false, nonparametricConfLevel: 0.95, nonparametricTolRoot: 1e-4, nonparametricPostHoc: 'dunn', nonparametricAdjust: 'auto', nonparametricNemenyiDist: 'Tukey' };
  const go = (options) => groupRun({ api, rs: api.core, executionDataset: data, executionLocale: 'en', executionSection: 'nonparametric', getOption: (key) => ({ ...base, ...options })[key], locale: { value: 'en' }, t });
  const direct = T.brunnerMunzelTest([2, 3, 3, 3, 2], [1, 2, 2, 3, 1]);
  for (const outcomeVariable of ['s', 'w']) {
    const result = await go({ outcomeVariable, nonparametricTwoGroupTest: 'brunner-munzel' });
    assert.equal(result.values.pValue, direct.pValue);
    assert.deepEqual(result.groupSummary, [{ group: 'b', n: 5 }, { group: 'a', n: 5 }]);
    assert.equal(result.detail, 'Brunner–Munzel test');
  }
  assert.equal((await go({ outcomeVariable: 's' })).nonparametricInfo.kind, 'wilcoxon');
});
