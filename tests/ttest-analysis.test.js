import test from 'node:test';
import assert from 'node:assert/strict';
import { tTest } from '@numero-uno-jpn/rstats';
import { runTTestAnalysis } from '../src/services/ttest-analysis.js';

test('one-sample t-test matches an independent SciPy reference', () => {
  const result = runTTestAnalysis({
    mode: 'oneSample',
    firstValues: [5.1, 4.9, 5.6, 5.8, 6.0, 5.4],
    mu: 5,
    alternative: 'two.sided',
    confLevel: 0.95,
  }, tTest);
  assert.deepEqual(result.sampleSizes, [6]);
  assert.ok(Math.abs(result.values.statistic - 2.7351263280759683) < 1e-12);
  assert.equal(result.values.parameter, 5);
  assert.ok(Math.abs(result.values.pValue - 0.04102919855187952) < 1e-12);
  assert.ok(Math.abs(result.values.confInt[0] - 5.028074545960438) < 1e-12);
  assert.ok(Math.abs(result.values.confInt[1] - 5.905258787372894) < 1e-12);
});

test('one-sided alternatives match independent SciPy reference tails', () => {
  const common = {
    mode: 'oneSample',
    firstValues: [5.1, 4.9, 5.6, 5.8, 6.0, 5.4],
    mu: 5,
  };
  const greater = runTTestAnalysis({ ...common, alternative: 'greater' }, tTest);
  const less = runTTestAnalysis({ ...common, alternative: 'less' }, tTest);
  assert.ok(Math.abs(greater.values.pValue - 0.02051459927593976) < 1e-12);
  assert.ok(Math.abs(less.values.pValue - 0.9794854007240602) < 1e-12);
});

test('independent Welch t-test matches an independent SciPy reference', () => {
  const result = runTTestAnalysis({
    mode: 'independent',
    firstValues: [1, 2, 3, 4, 5],
    secondValues: [3, 4, 5, 6, 8],
    varEqual: false,
  }, tTest);
  assert.deepEqual(result.sampleSizes, [5, 5]);
  assert.ok(Math.abs(result.values.statistic - (-1.9756583222945239)) < 1e-12);
  assert.ok(Math.abs(result.values.parameter - 7.711133400200603) < 1e-12);
  assert.ok(Math.abs(result.values.pValue - 0.08495606629724337) < 1e-12);
});

test('pooled Student t-test matches an independent SciPy reference', () => {
  const result = runTTestAnalysis({
    mode: 'independent',
    firstValues: [1, 2, 3, 4],
    secondValues: [3, 4, 5, 6],
    varEqual: true,
  }, tTest);
  assert.deepEqual(result.sampleSizes, [4, 4]);
  assert.equal(result.values.parameter, 6);
  assert.ok(Math.abs(result.values.statistic - (-2.1908902300206643)) < 1e-12);
  assert.ok(Math.abs(result.values.pValue - 0.07098765432098762) < 1e-12);
});

test('pooled Student t-test accepts a singleton group when there are at least three observations total', () => {
  const result = runTTestAnalysis({
    mode: 'independent',
    firstValues: [1],
    secondValues: [2, 3],
    varEqual: true,
  }, tTest);
  assert.deepEqual(result.sampleSizes, [1, 2]);
  assert.equal(result.values.parameter, 1);
  assert.ok(Math.abs(result.values.statistic - (-Math.sqrt(3))) < 1e-12);
  assert.ok(Math.abs(result.values.pValue - (1 / 3)) < 1e-12);
});

test('pooled Student requires three observations total while Welch requires two per group', () => {
  assert.throws(() => runTTestAnalysis({
    mode: 'independent',
    firstValues: [1],
    secondValues: [2],
    varEqual: true,
  }, tTest), /at least three valid observations in total/);
  assert.throws(() => runTTestAnalysis({
    mode: 'independent',
    firstValues: [1],
    secondValues: [2, 3],
    varEqual: false,
  }, tTest), /Welch t-test requires at least two/);
});

test('whitespace-only observations are missing rather than numeric zero', () => {
  const result = runTTestAnalysis({
    mode: 'oneSample',
    firstValues: [1, '   ', '\t', 2, null],
  }, tTest);
  assert.deepEqual(result.sampleSizes, [2]);
  assert.equal(result.missing, 3);
  assert.equal(result.invalid, 0);
  assert.throws(() => runTTestAnalysis({
    mode: 'oneSample',
    firstValues: [1, 2],
    mu: '   ',
  }, tTest), /null mean or difference/);
});

test('paired t-test uses complete pairs and matches an independent SciPy reference', () => {
  const result = runTTestAnalysis({
    mode: 'paired',
    firstValues: [5, 6, 7, 8, 9],
    secondValues: [4, 6, 6, 7, 8],
  }, tTest);
  assert.deepEqual(result.sampleSizes, [5, 5]);
  assert.ok(Math.abs(result.values.statistic - 4) < 1e-12);
  assert.equal(result.values.parameter, 4);
  assert.ok(Math.abs(result.values.pValue - 0.016130089900092553) < 1e-12);
  assert.ok(Math.abs(result.values.confInt[0] - 0.24471097896044125) < 1e-12);
  assert.ok(Math.abs(result.values.confInt[1] - 1.355289021039559) < 1e-12);
});

test('paired t-test excludes a row when either member of the pair is missing or invalid', () => {
  const result = runTTestAnalysis({
    mode: 'paired',
    firstValues: [5, 6, null, 8, 9, 'bad'],
    secondValues: [4, 6, 6, 7, 8, 7],
  }, tTest);
  assert.deepEqual(result.sampleSizes, [4, 4]);
  assert.equal(result.missingPairs, 1);
  assert.equal(result.invalidPairs, 1);
  assert.equal(result.excludedPairs, 2);
});

test('independent and one-sample tests count missing and invalid values separately', () => {
  const one = runTTestAnalysis({
    mode: 'oneSample',
    firstValues: [1, 2, null, '', NaN, Infinity, 'bad', 3],
  }, tTest);
  assert.deepEqual(one.sampleSizes, [3]);
  assert.equal(one.missing, 2);
  assert.equal(one.invalid, 3);
  const independent = runTTestAnalysis({
    mode: 'independent',
    firstValues: [1, 2, null, 'bad', 3],
    secondValues: [4, 5, '', Infinity, 6],
  }, tTest);
  assert.deepEqual(independent.sampleSizes, [3, 3]);
  assert.equal(independent.missing, 2);
  assert.equal(independent.invalid, 2);
});

test('t-test observations reject booleans and non-scalar values instead of coercing them', () => {
  const result = runTTestAnalysis({
    mode: 'oneSample',
    firstValues: [1, true, { value: 2 }, Symbol('not numeric'), 3],
  }, tTest);
  assert.deepEqual(result.sampleSizes, [2]);
  assert.equal(result.missing, 0);
  assert.equal(result.invalid, 3);
});

test('t-test adapter rejects unsupported alternative hypotheses', () => {
  assert.throws(() => runTTestAnalysis({
    mode: 'oneSample',
    firstValues: [1, 2, 3],
    alternative: 'two-sided',
  }, tTest), /alternative hypothesis must be/);
});

test('one-sample, independent, and paired t-tests reject zero-variance samples', () => {
  assert.throws(() => runTTestAnalysis({
    mode: 'oneSample', firstValues: [0, 0],
  }, tTest), /essentially constant/);
  assert.throws(() => runTTestAnalysis({
    mode: 'independent', firstValues: [1, 1], secondValues: [2, 2],
  }, tTest), /essentially constant/);
  assert.throws(() => runTTestAnalysis({
    mode: 'paired', firstValues: [1, 2, 3], secondValues: [1, 2, 3],
  }, tTest), /essentially constant/);
});

test('t-test adapter rejects insufficient samples and invalid options', () => {
  assert.throws(() => runTTestAnalysis({ mode: 'oneSample', firstValues: [1] }, tTest), /at least two valid observations/);
  assert.throws(() => runTTestAnalysis({ mode: 'paired', firstValues: [1, 2], secondValues: [1] }, tTest), /same number of rows/);
  assert.throws(() => runTTestAnalysis({ mode: 'independent', firstValues: [1], secondValues: [2] }, tTest), /Welch t-test requires at least two/);
  assert.throws(() => runTTestAnalysis({ mode: 'oneSample', firstValues: [1, 2], confLevel: 1 }, tTest), /confidence level/);
  assert.throws(() => runTTestAnalysis({ mode: 'oneSample', firstValues: [1, 2], mu: '' }, tTest), /null mean or difference/);
});
