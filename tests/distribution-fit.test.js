import test from 'node:test';
import assert from 'node:assert/strict';
import { dnorm, dexp, dlnorm } from '@numero-uno-jpn/rstats';
import { fitCommonDistributions } from '../src/services/distribution-fit.js';

const api = { dnorm, dexp, dlnorm };
const values = [0.5, 0.8, 1.2, 1.5, 2.0, 2.4, 3.1, 4.2];

test('normal, exponential and lognormal MLEs agree with independent SciPy reference values', () => {
  const result = fitCommonDistributions(values, api);
  assert.equal(result.n, 8);
  assert.deepEqual(result.fits.map((fit) => fit.name), ['normal', 'exponential', 'lognormal']);
  const [normal, exponential, lognormal] = result.fits;
  assert.ok(normal.available && exponential.available && lognormal.available);
  assert.ok(Math.abs(normal.parameters.mean - 1.9625) < 1e-12);
  assert.ok(Math.abs(normal.logLik - (-12.544048512055626)) < 1e-8);
  assert.ok(Math.abs(normal.aic - 29.088097024111253) < 1e-8);
  assert.ok(Math.abs(normal.bic - 29.246980107470925) < 1e-8);
  assert.ok(Math.abs(exponential.parameters.rate - 0.5095541401273885) < 1e-12);
  assert.ok(Math.abs(exponential.logLik - (-13.393753365395412)) < 1e-8);
  assert.ok(Math.abs(exponential.aic - 28.787506730790824) < 1e-8);
  assert.ok(Math.abs(lognormal.parameters.meanlog - 0.4758248109652791) < 1e-12);
  assert.ok(Math.abs(lognormal.parameters.sdlog - 0.6617261530600046) < 1e-12);
  assert.ok(Math.abs(lognormal.logLik - (-11.854878955751278)) < 1e-8);
  assert.ok(Math.abs(lognormal.aic - 27.709757911502557) < 1e-8);
});

test('distribution support restrictions are explicit', () => {
  const withNegative = fitCommonDistributions([-2, -1, 0, 1, 2], api);
  assert.equal(withNegative.fits[0].available, true);
  assert.deepEqual(withNegative.fits[1], { name: 'exponential', available: false, reason: 'support' });
  assert.deepEqual(withNegative.fits[2], { name: 'lognormal', available: false, reason: 'support' });
  const withZero = fitCommonDistributions([0, 1, 2, 3], api);
  assert.equal(withZero.fits[1].available, true);
  assert.deepEqual(withZero.fits[2], { name: 'lognormal', available: false, reason: 'support' });
});

test('constant and undersized samples do not produce degenerate continuous fits', () => {
  const constant = fitCommonDistributions([3, 3, 3, 3], api);
  assert.deepEqual(constant.fits[0], { name: 'normal', available: false, reason: 'degenerate' });
  assert.equal(constant.fits[1].available, true);
  assert.deepEqual(constant.fits[2], { name: 'lognormal', available: false, reason: 'degenerate' });
  assert.deepEqual(fitCommonDistributions([1, null], api), {
    n: 1, missing: 1, invalid: 0, fits: [], reason: 'sampleSize',
  });
});

test('missing and invalid observations are counted without entering the likelihood', () => {
  const result = fitCommonDistributions([0.5, null, 0.8, 'bad', 1.2, '', 1.5, 2, 2.4, 3.1, 4.2], api);
  assert.equal(result.n, 8);
  assert.equal(result.missing, 2);
  assert.equal(result.invalid, 1);
  assert.ok(result.fits.every((fit) => fit.available));
});

test('distribution fitting rejects missing engine functions', () => {
  assert.throws(() => fitCommonDistributions(values, { dnorm, dexp }), /dlnorm/);
});

test('all-missing and all-invalid samples report unavailable distribution fits', () => {
  const missing = fitCommonDistributions([null, undefined, ''], api);
  assert.deepEqual(missing, { n: 0, missing: 3, invalid: 0, fits: [], reason: 'sampleSize' });
  const invalid = fitCommonDistributions(['bad', NaN, Infinity], api);
  assert.deepEqual(invalid, { n: 0, missing: 0, invalid: 3, fits: [], reason: 'sampleSize' });
});
