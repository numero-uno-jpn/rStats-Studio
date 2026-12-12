import test from 'node:test';
import assert from 'node:assert/strict';
import { shapiroTest } from '@numero-uno-jpn/rstats';
import { runShapiroWilk } from '../src/services/rstats.js';

const api = { shapiroTest };

test('Shapiro-Wilk agrees with an independent SciPy reference fixture', () => {
  const values = [2.1, 3.4, 1.9, 5.6, 4.4, 3.3, 2.8, 4.1, 3.9, 6.2];
  const result = runShapiroWilk(values, api);
  assert.equal(result.available, true);
  assert.equal(result.n, 10);
  assert.equal(result.result.method, 'Shapiro-Wilk normality test');
  assert.ok(Math.abs(result.result.statistic - 0.9586525101340807) < 1e-8);
  assert.ok(Math.abs(result.result.pValue - 0.770404728929781) < 1e-8);
});

test('Shapiro-Wilk drops explicit missing values before checking sample size', () => {
  const result = runShapiroWilk([2.1, null, 3.4, '', 1.9, 5.6, 4.4, 3.3, 2.8, 4.1, 3.9, 6.2], api);
  assert.equal(result.available, true);
  assert.equal(result.n, 10);
  assert.ok(Math.abs(result.result.statistic - 0.9586525101340807) < 1e-8);
});

test('Shapiro-Wilk is withheld outside the documented sample-size range', () => {
  assert.deepEqual(runShapiroWilk([1, 2], api), { available: false, reason: 'sampleSize', n: 2 });
  const large = runShapiroWilk(Array.from({ length: 5001 }, (_, i) => i), api);
  assert.deepEqual(large, { available: false, reason: 'sampleSize', n: 5001 });
});

test('Shapiro-Wilk is withheld for constant observations', () => {
  assert.deepEqual(runShapiroWilk([4, 4, 4, 4], api), { available: false, reason: 'constant', n: 4 });
});

test('Shapiro-Wilk adapter rejects an unavailable test API', () => {
  assert.throws(() => runShapiroWilk([1, 2, 3], {}), /not available/);
});
