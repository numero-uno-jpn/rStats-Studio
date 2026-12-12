import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPValue } from '../src/services/statistical-format.js';

test('p values below 0.001 are not rounded to misleading zero', () => {
  assert.equal(formatPValue(0.00042, 'en'), '<0.001');
  assert.equal(formatPValue(0, 'en'), '<0.001');
  assert.equal(formatPValue(1e-40, 'en'), '<0.001');
});

test('p values at and above 0.001 retain useful significant digits', () => {
  assert.equal(formatPValue(0.001, 'en'), '0.001');
  assert.equal(formatPValue(0.123456, 'en'), '0.1235');
  assert.equal(formatPValue(1, 'en'), '1');
});

test('p value threshold uses the selected locale decimal separator', () => {
  assert.equal(formatPValue(0.0002, 'de'), '<0,001');
  assert.equal(formatPValue(0.0002, 'fr'), '<0,001');
  assert.equal(formatPValue(0.0002, 'ja'), '<0.001');
});

test('invalid p values are displayed as unavailable', () => {
  for (const value of [null, undefined, NaN, Infinity, -0.1, 1.1]) {
    assert.equal(formatPValue(value, 'en'), '—');
  }
});
