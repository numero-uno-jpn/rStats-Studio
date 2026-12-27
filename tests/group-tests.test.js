// What the forms for groups compute beyond the shared tests, against R 4.5.2 (PMCMRplus, afex, DescTools): tests/fixtures/group-tests.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { againstControl, completeRows, jonckheere, linearTrend, repeatedAnova, repeatedPairs, repeatedTrend, testOf } from '../src/services/group-tests.js';
import { loadRStats } from '../src/services/rstats.js';

const R = JSON.parse(readFileSync(new URL('./fixtures/group-tests.json', import.meta.url), 'utf8'));
const { tests } = await loadRStats();
const [groups, times] = [['a', 'b', 'c'], ['t1', 't2', 't3', 't4']];
const near = (actual, expected, tolerance = 1e-9) => {
  assert.equal(actual.length, expected.length);
  actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) <= tolerance * Math.max(1, Math.abs(expected[i])), `${i}: ${value} for ${expected[i]}`));
};

test('the choices lead to one test each', () => {
  const at = (paired, count, by, more) => testOf({ paired, count, by, ...more });
  assert.deepEqual([at(false, 2, 'mean'), at(false, 2, 'mean', { equal: true }), at(false, 2, 'rank'), at(false, 2, 'rank', { twoGroupTest: 'wilcoxon' })], ['welch-t', 'student-t', 'brunner-munzel', 'mann-whitney']);
  assert.deepEqual([at(false, 3, 'mean'), at(false, 3, 'mean', { equal: true }), at(false, 3, 'rank')], ['welch-anova', 'anova', 'kruskal-wallis']);
  assert.deepEqual([at(true, 2, 'mean'), at(true, 2, 'rank'), at(true, 3, 'mean'), at(true, 3, 'rank')], ['paired-t', 'signed-rank', 'repeated-anova', 'friedman']);
  const ordered = { ordered: true };
  assert.deepEqual([at(false, 3, 'mean', ordered), at(false, 3, 'rank', ordered), at(true, 3, 'mean', ordered), at(true, 3, 'rank', ordered)], ['linear-trend', 'jonckheere', 'repeated-trend', 'page']);
  // Two groups have no order to test.
  assert.deepEqual([at(false, 2, 'mean', ordered), at(true, 2, 'rank', ordered), at(false, 1, 'mean')], ['welch-t', 'signed-rank', null]);
});

test('groups: the trends and the comparisons with one control', () => {
  const slope = linearTrend(R.samples, {}, tests);
  near([slope.slope, slope.stdErr, slope.statistic, slope.pValue, ...slope.confInt], R.linear);
  const order = jonckheere(R.samples, groups, tests);
  near([order.statistic, order.pValue], R.jonckheere);
  // R integrates Dunnett's distribution with random numbers.
  for (const [method, tolerance] of [['dunnett', 1e-5], ['dunn', 1e-9], ['steel', 1e-9]]) {
    const { pairs } = againstControl(R.samples, groups, 'b', method, tests);
    assert.deepEqual(pairs.map(({ group1, group2 }) => [group1, group2]), [['b', 'a'], ['b', 'c']]);
    near(pairs.map(({ statistic }) => statistic), R[method].stat);
    near(pairs.map(({ pValue }) => pValue), R[method].p, tolerance);
  }
});

test('three or more measurements: the analysis of variance, the pairs and the trend', () => {
  const made = repeatedAnova(R.matrix, times, tests);
  near([...made.df, made.statistic, made.ges, made.pValue], [0, 1, 3, 4, 5].map((i) => R.anova[i]));
  near([...made.plain.df, made.plain.pValue], [R.plain[0], R.plain[1], R.plain[5]]);
  // Of Mauchly's p-value R has a wrong term for more than three measurements (rStats.js, "docs/differences-from-r.md").
  near([made.epsilon, made.mauchly.statistic], [R.eps, R.mauchly[0]]);
  near([made.mauchly.pValue], [R.mauchly[1]], 1e-3);
  for (const [method, key, tolerance] of [['t', 'pt', 1e-9], ['conover', 'conover', 1e-9], ['nemenyi', 'nemenyi', 1e-8]]) {
    const { pairs } = repeatedPairs(R.matrix, times, method, tests);
    assert.deepEqual(pairs.slice(0, 3).map(({ group1, group2 }) => [group1, group2]), [['t1', 't2'], ['t1', 't3'], ['t2', 't3']]);
    near(pairs.map(({ pValue }) => pValue), R[key], tolerance);
  }
  // With ties the engine gives the exact p-value (as R 4.6), R 4.5 the normal one.
  near(repeatedPairs(R.matrix, times, 'signed-rank', tests).pairs.map(({ pValue }) => pValue), R.pw, 1e-4);
  const slope = repeatedTrend(R.matrix, {}, tests);
  near([slope.slope, slope.statistic, slope.df, slope.pValue, ...slope.confInt], R.trend);
});

test('subjects without a value in one of the columns are left out and counted', () => {
  assert.deepEqual(completeRows([[1, 2, null, 4], [5, '', 7, '8']]), { rows: [[1, 5], [4, 8]], left: 2 });
});
