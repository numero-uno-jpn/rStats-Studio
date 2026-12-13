import test from 'node:test';
import assert from 'node:assert/strict';
import { mean, sd, median, quantile, IQR, mad, skewness, kurtosis, boxplotStats } from '@numero-uno-jpn/rstats';
import { summarize } from '../src/services/rstats.js';

const descriptiveApi = { mean, sd, median, quantile, IQR, mad, skewness, kurtosis, boxplotStats };

test('descriptive summary includes quantiles and robust distribution measures', () => {
  const result = summarize([1, 2, 3, 4, 5], descriptiveApi);
  assert.equal(result.n, 5);
  assert.equal(result.missing, 0);
  assert.equal(result.invalid, 0);
  assert.equal(result.mean, 3);
  assert.ok(Math.abs(result.sd - Math.sqrt(2.5)) < 1e-12);
  assert.equal(result.median, 3);
  assert.equal(result.q1, 2);
  assert.equal(result.q3, 4);
  assert.equal(result.iqr, 2);
  assert.ok(Math.abs(result.mad - 1.4826) < 1e-12);
  assert.ok(Math.abs(result.skewness) < 1e-12);
  assert.ok(Math.abs(result.kurtosis + 1.912) < 1e-10);
  assert.equal(result.outlierCount, 0);
});

test('descriptive summary distinguishes missing and non-numeric observations', () => {
  const result = summarize([1, null, '', undefined, 'not numeric', 3], descriptiveApi);
  assert.equal(result.n, 2);
  assert.equal(result.missing, 3);
  assert.equal(result.invalid, 1);
  assert.equal(result.mean, 2);
  assert.equal(result.sd, Math.SQRT2);
});

test('descriptive summary returns null dispersion for a single observation', () => {
  const result = summarize([7], descriptiveApi);
  assert.equal(result.n, 1);
  assert.equal(result.sd, null);
  assert.equal(result.skewness, null);
  assert.equal(result.kurtosis, null);
  assert.equal(result.iqr, 0);
  assert.equal(result.outlierCount, 0);
});

test('descriptive summary preserves all-missing and all-invalid columns without inventing statistics', () => {
  const missing = summarize([null, '', undefined], descriptiveApi);
  assert.equal(missing.n, 0);
  assert.equal(missing.missing, 3);
  assert.equal(missing.invalid, 0);
  assert.equal(missing.mean, null);
  assert.equal(missing.median, null);
  assert.equal(missing.min, null);
  assert.equal(missing.q1, null);
  assert.equal(missing.q3, null);
  assert.equal(missing.max, null);
  assert.equal(missing.outlierCount, 0);
  const invalid = summarize(['x', Infinity, NaN], descriptiveApi);
  assert.equal(invalid.n, 0);
  assert.equal(invalid.missing, 0);
  assert.equal(invalid.invalid, 3);
  assert.equal(invalid.sd, null);
});

test('descriptive summary retains missingness in full and selected-range inputs', () => {
  const result = summarize([1, 2, 3, 4, 5, 6, 7, 8, 100, null, '', undefined], descriptiveApi);
  assert.equal(result.n, 9);
  assert.equal(result.missing, 3);
  assert.equal(result.invalid, 0);
  assert.equal(result.mean, 136 / 9);
  assert.equal(result.min, 1);
  assert.equal(result.max, 100);
  assert.equal(result.outlierCount, 1);
});

test('descriptive summary handles large vectors without spread-argument limits', () => {
  const values = Array.from({ length: 150000 }, (_, index) => index);
  const result = summarize(values, descriptiveApi);
  assert.equal(result.n, 150000);
  assert.equal(result.min, 0);
  assert.equal(result.max, 149999);
  assert.equal(result.outlierCount, null);
});
