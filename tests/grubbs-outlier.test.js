import test from 'node:test';
import assert from 'node:assert/strict';
import { grubbsTest } from '@numero-uno-jpn/rstats';
import { runGrubbsOutlierTest } from '../src/services/rstats.js';

const tests = { grubbsTest };
const rs = { mean: (values) => values.reduce((sum, value) => sum + value, 0) / values.length };
const sample = [10, 12, 13, 12, 11, 12, 10, 100];

test('two-sided Grubbs test matches an independent Student-t reference fixture', () => {
  const result = runGrubbsOutlierTest(sample, tests, rs);
  assert.equal(result.available, true);
  assert.equal(result.n, 8);
  assert.equal(result.testedValue, 100);
  assert.ok(Math.abs(result.result.statistic[0] - 2.473484237348154) < 1e-12);
  assert.ok(Math.abs(result.result.statistic[1] - 0.0011225677698320305) < 1e-12);
  assert.ok(Math.abs(result.result.pValue - 3.5380227585714637e-9) < 1e-14);
  assert.deepEqual(result.result.statisticName, ['G', 'U']);
  assert.match(result.result.alternative, /^highest value 100 is an outlier$/);
});

test('Grubbs adapter uses two-sided p-values rather than engine default one-sided p-values', () => {
  const twoSided = runGrubbsOutlierTest(sample, tests, rs);
  const oneSided = grubbsTest(sample);
  assert.ok(Math.abs(twoSided.result.pValue - 2 * oneSided.pValue) < 1e-12);
});

test('Grubbs adapter separates missing and invalid observations', () => {
  const result = runGrubbsOutlierTest([10, 12, null, undefined, '', NaN, Infinity, 'bad', 13, 12, 11, 12, 10, 100], tests, rs);
  assert.equal(result.n, 8);
  assert.equal(result.missing, 3);
  assert.equal(result.invalid, 3);
  assert.equal(result.testedValue, 100);
});

test('Grubbs adapter guards insufficient and constant samples', () => {
  const small = runGrubbsOutlierTest([1, 2], tests, rs);
  assert.equal(small.available, false);
  assert.equal(small.reason, 'sampleSize');
  const constant = runGrubbsOutlierTest([4, 4, 4, 4], tests, rs);
  assert.equal(constant.available, false);
  assert.equal(constant.reason, 'constant');
});

test('Grubbs adapter requires the engine method', () => {
  assert.throws(() => runGrubbsOutlierTest(sample, {}, rs), /Grubbs outlier test is not available/);
});
