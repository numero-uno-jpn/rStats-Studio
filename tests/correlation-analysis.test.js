import test from 'node:test';
import assert from 'node:assert/strict';
import { corTest } from '@numero-uno-jpn/rstats/tests';
import { runCorrelationAnalysis } from '../src/services/correlation-analysis.js';

const x = [1, 2, 3, 4, 5, 6];
const y = [1, 2, 4, 3, 5, 7];

test('Pearson correlation matches an independent SciPy reference and returns its confidence interval', () => {
  const result = runCorrelationAnalysis({ firstValues: x, secondValues: y }, corTest);
  assert.equal(result.method, 'pearson');
  assert.deepEqual(result.sampleInfo, {
    totalPairs: 6, completePairs: 6, missingPairs: 0, invalidPairs: 0, excludedPairs: 0,
  });
  assert.ok(Math.abs(result.values.estimate - 0.9402561526802476) < 1e-12);
  assert.ok(Math.abs(result.values.statistic - 5.523318047471203) < 1e-11);
  assert.ok(Math.abs(result.values.pValue - 0.005247368266448161) < 1e-12);
  assert.ok(Math.abs(result.values.confInt[0] - 0.5431893545746324) < 1e-12);
  assert.ok(Math.abs(result.values.confInt[1] - 0.9936145364738324) < 1e-12);
});

test('Spearman and Kendall exact inference match permutation references', () => {
  const spearman = runCorrelationAnalysis({
    firstValues: x, secondValues: y, method: 'spearman',
  }, corTest);
  const kendall = runCorrelationAnalysis({
    firstValues: x, secondValues: y, method: 'kendall',
  }, corTest);
  assert.ok(Math.abs(spearman.values.estimate - 0.942857142857143) < 1e-12);
  assert.ok(Math.abs(spearman.values.pValue - (1 / 60)) < 1e-12);
  assert.equal(spearman.values.statisticName, 'S');
  assert.ok(Math.abs(kendall.values.estimate - (13 / 15)) < 1e-12);
  assert.ok(Math.abs(kendall.values.pValue - (1 / 60)) < 1e-12);
  assert.equal(kendall.values.statisticName, 'T');
});

test('correlation uses complete pairs and separately counts missing and invalid pairs', () => {
  const result = runCorrelationAnalysis({
    firstValues: [1, 2, null, 'bad', 5, 6],
    secondValues: [1, 2, 3, 4, '  ', 7],
  }, corTest);
  assert.deepEqual(result.sampleInfo, {
    totalPairs: 6, completePairs: 3, missingPairs: 2, invalidPairs: 1, excludedPairs: 3,
  });
  assert.ok(Number.isFinite(result.values.estimate));
});

test('rank methods expose tie warnings and allow explicit approximation and continuity options', () => {
  const firstValues = [1, 2, 2, 4, 5, 6];
  const secondValues = [2, 4, 3, 4, 5, 7];
  const exact = runCorrelationAnalysis({ firstValues, secondValues, method: 'spearman' }, corTest);
  assert.ok(exact.values.warnings.some((warning) => warning.includes('ties')));
  const approximate = runCorrelationAnalysis({
    firstValues, secondValues, method: 'kendall', exact: false, continuity: true,
  }, corTest);
  assert.equal(approximate.exact, false);
  assert.equal(approximate.continuity, true);
  assert.ok(Number.isFinite(approximate.values.pValue));
});

test('correlation adapter validates method, options, row alignment, and minimum sample size', () => {
  assert.throws(() => runCorrelationAnalysis({ firstValues: [1], secondValues: [1] }, corTest), /at least three complete pairs/);
  assert.throws(() => runCorrelationAnalysis({ firstValues: [1], secondValues: [1], method: 'invalid' }, corTest), /Pearson, Spearman, or Kendall/);
  assert.throws(() => runCorrelationAnalysis({ firstValues: [1, 2], secondValues: [1] }, corTest), /same number of rows/);
  assert.throws(() => runCorrelationAnalysis({ firstValues: [1, 2], secondValues: [1, 2], method: 'kendall' }, corTest), /at least two complete pairs/);
  assert.throws(() => runCorrelationAnalysis({ firstValues: [1, 2, 3], secondValues: [1, 2, 3], confLevel: 1 }, corTest), /confidence level/);
});

test('constant variables preserve the engine warning instead of fabricating a correlation', () => {
  const result = runCorrelationAnalysis({
    firstValues: [1, 1, 1, 1], secondValues: [2, 3, 4, 5],
  }, corTest);
  assert.ok(Number.isNaN(result.values.estimate));
  assert.ok(result.values.warnings.some((warning) => warning.includes('standard deviation is zero')));
});
