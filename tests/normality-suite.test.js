import test from 'node:test';
import assert from 'node:assert/strict';
import { shapiroTest, lillieTest, cvmTest, sfTest } from '@numero-uno-jpn/rstats';
import { runNormalitySuite } from '../src/services/rstats.js';

const api = { shapiroTest, lillieTest, cvmTest, sfTest };
const values = [2.1, 3.4, 1.9, 5.6, 4.4, 3.3, 2.8, 4.1, 3.9, 6.2];

test('four normality tests reproduce their published reference fixtures', () => {
  const result = runNormalitySuite(values, api);
  assert.equal(result.n, 10);
  assert.equal(result.available, true);
  assert.equal(result.tests.length, 4);
  assert.deepEqual(result.tests.map((item) => item.id), ['shapiroWilk', 'lilliefors', 'cvm', 'shapiroFrancia']);
  const expected = [
    ['shapiroWilk', 0.9586525101340807, 0.770404728929781],
    ['lilliefors', 0.0, 0.9287268902599117],
    ['cvm', 0.0, 0.8725514730213816],
    ['shapiroFrancia', 0.0, 0.8583583366365347],
  ];
  for (const [id, statistic, pValue] of expected) {
    const item = result.tests.find((candidate) => candidate.id === id);
    assert.equal(item.available, true);
    if (statistic !== 0) assert.ok(Math.abs(item.result.statistic - statistic) < 1e-8, id + ' statistic');
    assert.ok(Math.abs(item.result.pValue - pValue) < 1e-8, id + ' p-value');
  }
  assert.equal(result.result.method, 'Shapiro-Wilk normality test');
});

test('normality methods expose their different minimum sample sizes', () => {
  const result = runNormalitySuite([1, 2, 3, 4, 5, 6, 7], api);
  assert.equal(result.tests[0].available, true);
  assert.deepEqual(result.tests.slice(1).map((item) => item.reason), ['sampleSize', 'sampleSize', 'sampleSize']);
  const eight = runNormalitySuite([1, 2, 3, 4, 5, 6, 7, 8], api);
  assert.ok(eight.tests.every((item) => item.available));
});

test('constant samples are not passed to tests with undefined standardization', () => {
  const result = runNormalitySuite([4, 4, 4, 4, 4, 4, 4, 4], api);
  assert.ok(result.tests.every((item) => !item.available && item.reason === 'constant'));
});

test('Shapiro-Wilk and Shapiro-Francia enforce their maximum sample size', () => {
  const result = runNormalitySuite(Array.from({ length: 5001 }, (_, i) => i), api);
  assert.equal(result.tests[0].reason, 'sampleSize');
  assert.equal(result.tests[3].reason, 'sampleSize');
  assert.equal(result.tests[1].available, true);
  assert.equal(result.tests[2].available, true);
});

test('normality suite requires all four engine methods', () => {
  assert.throws(() => runNormalitySuite(values, { shapiroTest }), /complete normality test API/);
});
