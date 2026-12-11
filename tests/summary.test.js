import test from 'node:test';
import assert from 'node:assert/strict';
import { mean, sd, median } from '@numero-uno-jpn/rstats';
import { summarize } from '../src/services/rstats.js';

test('descriptive summary matches hand-calculated reference values', () => {
  const result = summarize([1, 2, 3, 4, 5], { mean, sd, median });
  assert.equal(result.n, 5);
  assert.equal(result.mean, 3);
  assert.ok(Math.abs(result.sd - Math.sqrt(2.5)) < 1e-12);
  assert.equal(result.median, 3);
});
