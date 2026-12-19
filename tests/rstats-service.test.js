import test from 'node:test';
import assert from 'node:assert/strict';
import * as descriptive from '@numero-uno-jpn/rstats/descriptive';
import { summarize } from '../src/services/rstats.js';

test('summarize delegates Tukey outlier detection to rStats.js boxplotStats', () => {
  const values = [1, 2, 3, 4, 5, 40, null, '', 'invalid'];
  const result = summarize(values, descriptive);
  const expected = descriptive.boxplotStats([1, 2, 3, 4, 5, 40], { doConf: false }).out.length;
  assert.equal(result.n, 6);
  assert.equal(result.missing, 2);
  assert.equal(result.invalid, 1);
  assert.equal(result.outlierCount, expected);
});

test('summarize returns an empty summary without asking the engine for statistics', () => {
  const result = summarize([null, '', 'not numeric'], {});
  assert.equal(result.n, 0);
  assert.equal(result.missing, 2);
  assert.equal(result.invalid, 1);
  assert.equal(result.outlierCount, 0);
});
