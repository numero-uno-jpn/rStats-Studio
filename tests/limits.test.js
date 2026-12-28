import test from 'node:test';
import assert from 'node:assert/strict';
import * as tests from '@numero-uno-jpn/rstats/tests';
import { beeswarmOffsets, histogramBreaks } from '../src/charts/chart-layout.js';
import { limitsOf } from '../src/services/limits.js';
import { separatorOf } from '../src/services/pasted-data.js';
import { signedResults } from '../src/services/signed-tests.js';

test('the limits of lists, also of none', () => {
  assert.deepEqual(limitsOf([3, 1], [2, 7]), [1, 7]);
  assert.deepEqual(limitsOf(new Set([4])), [4, 4]);
  assert.deepEqual(limitsOf([]), [Infinity, -Infinity]);
});

test('data of 200 000 rows are not too long for a chart, a test and a paste', () => {
  const values = Array.from({ length: 200000 }, (_, i) => (i * 7919) % 1000);
  assert.equal(beeswarmOffsets(values, 0.3).length, values.length);
  assert.equal(histogramBreaks(values, { breaks: 'width', binWidth: 100 }).at(-1), 1000);
  assert.ok(signedResults({ first: values, mu: 400 }, tests));
  assert.equal(separatorOf('1,2\n'.repeat(200000)), ',');
});
