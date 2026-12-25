import assert from 'node:assert/strict';
import test from 'node:test';
import { match } from '@numero-uno-jpn/rstats/causal';
import { withFixedDraws } from '../src/generated/run.js';

test('partners at the same distance are drawn the same way every time', async () => {
  const pairs = async (fn) => new Set(await Promise.all(Array.from({ length: 20 }, async () => JSON.stringify(await withFixedDraws(fn, () => match([1, 1, 1, 0, 0, 0, 0, 0, 0], [50, 60, 70, 50, 50, 60, 60, 70, 71], { M: 1 }).indexControl)))));
  assert.equal((await pairs('match')).size, 1);
  // The draws of other functions stay random.
  assert.ok((await pairs('other')).size > 1);
});
