import test from 'node:test';
import assert from 'node:assert/strict';
import { aov, aovSummary, lm, tTest } from '@numero-uno-jpn/rstats';
import { confint, corTest, kruskalTest, wilcoxTest } from '@numero-uno-jpn/rstats/tests';

const threeGroups = {
  score: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  group: ['A', 'A', 'A', 'B', 'B', 'B', 'C', 'C', 'C'],
};

test('one-way ANOVA matches a hand-checkable reference fixture', () => {
  const table = aovSummary(aov('score ~ factor(group)', threeGroups));
  assert.equal(table.table[0][0], 2);
  assert.equal(table.table[0][1], 54);
  assert.equal(table.table[0][2], 27);
  assert.ok(Math.abs(table.table[0][3] - 27) < 1e-10);
  assert.ok(Math.abs(table.table[0][4] - 0.001) < 1e-10);
});

test('Kruskal-Wallis matches a hand-checkable rank reference fixture', () => {
  const result = kruskalTest('score ~ factor(group)', threeGroups);
  assert.ok(Math.abs(result.statistic - 7.2) < 1e-10);
  assert.ok(Math.abs(result.pValue - 0.027323722447292555) < 1e-10);
});

test('Wilcoxon exact two-group test matches a separated-ranks reference fixture', () => {
  const twoGroups = { score: [1, 2, 3, 4, 5, 6], group: ['A', 'A', 'A', 'B', 'B', 'B'] };
  const result = wilcoxTest('score ~ factor(group)', twoGroups, { exact: true });
  assert.ok(Math.abs(result.pValue - 0.1) < 1e-10);
});

test('Pearson correlation matches a perfect linear reference fixture', () => {
  const data = { x: [1, 2, 3, 4, 5], y: [3, 5, 7, 9, 11] };
  const result = corTest('~ x + y', data);
  assert.equal(result.estimate, 1);
});

test('simple linear regression recovers hand-calculated coefficients', () => {
  const data = { x: [1, 2, 3, 4, 5], y: [3, 5, 7, 9, 11] };
  const fit = lm('y ~ x', data);
  assert.deepEqual(fit.coefficients, [1, 2]);
  assert.equal(fit.rSquared, 1);
});

test('linear regression summary matches an independent least-squares reference fixture', () => {
  const fit = lm('y ~ x', { x: [1, 2, 3, 4, 5], y: [3, 5, 8, 8, 11] });
  assert.ok(Math.abs(fit.coefficients[0] - 1.3) < 1e-12);
  assert.ok(Math.abs(fit.coefficients[1] - 1.9) < 1e-12);
  assert.equal(fit.nObs, 5);
  assert.equal(fit.dfResidual, 3);
  assert.ok(Math.abs(fit.sigma - 0.7958224257542214) < 1e-12);
  assert.ok(Math.abs(fit.rSquared - 0.95) < 1e-12);
  assert.ok(Math.abs(fit.adjRSquared - (14 / 15)) < 1e-12);
  assert.ok(Math.abs(fit.coefTable.stdError[0] - 0.834665599) < 1e-8);
  assert.ok(Math.abs(fit.coefTable.stdError[1] - 0.251661147) < 1e-8);
  assert.ok(Math.abs(fit.fStatistic.value - 57) < 1e-10);
  assert.ok(Math.abs(fit.fPValue - 0.00481823046819854) < 1e-12);
  const interval = confint(fit, { level: 0.95 });
  assert.ok(Math.abs(interval.lower[0] - (-1.356278460287947)) < 1e-10);
  assert.ok(Math.abs(interval.upper[0] - 3.956278460287945) < 1e-10);
  assert.ok(Math.abs(interval.lower[1] - 1.09910190986563) < 1e-10);
  assert.ok(Math.abs(interval.upper[1] - 2.70089809013437) < 1e-10);
});

test('weighted linear regression matches an independent weighted least-squares fixture', () => {
  const fit = lm('y ~ x', {
    x: [1, 2, 3, 4],
    y: [1, 2, 2, 5],
    w: [1, 2, 3, 4],
  }, { weights: 'w' });
  assert.ok(Math.abs(fit.coefficients[0] - (-1.1)) < 1e-12);
  assert.ok(Math.abs(fit.coefficients[1] - 1.4) < 1e-12);
  assert.deepEqual(fit.weights, [1, 2, 3, 4]);
  assert.equal(fit.nObs, 4);
  assert.equal(fit.dfResidual, 2);
});

test('linear regression distinguishes omit, exclude, and fail missing-value actions', () => {
  const data = { x: [1, 2, null, 4], y: [3, 5, 7, 9] };
  const omitted = lm('y ~ x', data, { naAction: 'omit' });
  assert.equal(omitted.nObs, 3);
  assert.deepEqual(omitted.rows, [0, 1, 3]);
  assert.equal(omitted.residuals.length, 3);
  assert.deepEqual(omitted.naAction, { type: 'omit', omitted: [2], nInput: 4 });

  const excluded = lm('y ~ x', data, { naAction: 'exclude' });
  assert.equal(excluded.nObs, 3);
  assert.deepEqual(excluded.rows, [0, 1, 3]);
  assert.equal(excluded.residuals.length, 4);
  assert.equal(excluded.fittedValues.length, 4);
  assert.ok(Number.isNaN(excluded.residuals[2]));
  assert.ok(Number.isNaN(excluded.fittedValues[2]));
  assert.deepEqual(excluded.naAction, { type: 'exclude', omitted: [2], nInput: 4 });

  assert.throws(() => lm('y ~ x', data, { naAction: 'fail' }), /missing values in object/);
});

test('independent Student t-test matches a hand-calculated reference fixture', () => {
  const result = tTest([1, 2, 3], [4, 5, 6], { varEqual: true });
  assert.ok(Math.abs(result.statistic - (-3.6742346141747673)) < 1e-10);
  assert.equal(result.parameter, 4);
  assert.ok(Math.abs(result.pValue - 0.02131164112875672) < 1e-10);
});

test('default Welch t-test matches an unequal-variance reference fixture', () => {
  const result = tTest([1, 2, 3], [10, 20, 30]);
  assert.ok(Math.abs(result.statistic - (-3.1022189439557004)) < 1e-10);
  assert.ok(Math.abs(result.parameter - 2.0399960003999604) < 1e-9);
  assert.ok(Math.abs(result.pValue - 0.08787460158677483) < 1e-10);
});
