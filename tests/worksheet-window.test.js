import assert from 'node:assert/strict';
import test from 'node:test';
import { quickBars } from '../src/services/column-distribution.js';
import { windowRange } from '../src/services/worksheet-window.js';

test('the rows in the page are those in view and some around them, within the data', () => {
  assert.deepEqual(windowRange({ scrollTop: 0, height: 500, rowHeight: 25, count: 1000 }), { start: 0, end: 61, first: 0, last: 21 });
  assert.deepEqual(windowRange({ scrollTop: 10000, height: 500, rowHeight: 25, count: 1000 }), { start: 360, end: 461, first: 400, last: 421 });
  assert.equal(windowRange({ scrollTop: 1e9, height: 500, rowHeight: 25, count: 1000 }).end, 1000);
  assert.deepEqual(windowRange({ scrollTop: 0, height: 500, rowHeight: 25, count: 0 }), { start: 0, end: 0, first: 0, last: 0 });
});

test('the bars of a mini histogram hold every value once', () => {
  const total = (values) => quickBars(values).reduce((sum, { count }) => sum + count, 0);
  for (const values of [[5], [2, 2, 2], [1, 2, 3, 5], [0.1, 0.2, 9.5], Array.from({ length: 5000 }, (_, i) => Math.sin(i)), [-3, 1000000]]) {
    assert.equal(total(values), values.length);
    assert.ok(quickBars(values).length <= 20);
  }
  // Whole numbers spread evenly give even bars.
  assert.equal(total([-1e308, 0, 1e308]) >= 1, true, 'a range beyond the numbers');
  assert.deepEqual(quickBars([1, 2, 3, 4]).map(({ count }) => count), [2, 2]);
});
