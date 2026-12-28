import test from 'node:test';
import assert from 'node:assert/strict';
import * as Plot from '@observablehq/plot';
import { crowded, darkness, DENSE_FROM, overlaps } from '../src/charts/dense-dots.js';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { RESULT_FIGURE_TEXTS } from '../src/i18n/result-figures.js';

test('every point is counted where it lies', () => {
  const stamp = [[-1, 0], [0, 0], [1, 0]];
  const count = overlaps([[2, 1], [2, 1], [3, 1], [0, 0]], stamp, 6, 3);
  assert.deepEqual([...count], [1, 1, 0, 0, 0, 0, 0, 2, 3, 3, 1, 0, 0, 0, 0, 0, 0, 0]);
  const many = Array.from({ length: 100000 }, (_, i) => [i % 50, (i * 7) % 40]);
  assert.equal(overlaps(many, [[0, 0]], 50, 40).reduce((a, b) => a + b, 0), 100000);
});

test('a point alone stays as visible as when drawn by itself, and more points are darker', () => {
  for (const most of [2, 5, 110, 4000]) {
    const opacity = darkness(most, 0.22);
    assert.equal(opacity(1), 0.22);
    const steps = Array.from({ length: most }, (_, i) => opacity(i + 1));
    assert.ok(steps.every((value, i) => i === 0 || value > steps[i - 1]), String(most));
    assert.ok(opacity(most * 10) <= 0.95);
  }
  assert.equal(darkness(1, 0.3)(1), 0.3);
  assert.equal(darkness(50, 1)(50), 1);
});

test('one crowded spot does not set the scale', () => {
  const count = new Uint32Array(10000).fill(3);
  count[0] = 5000;
  assert.equal(crowded([count]), 3);
  assert.equal(crowded([new Uint32Array(4)]), 1);
});

test('only the figures of a result with more than 1,000 points are drawn so', () => {
  const drawn = (n, more = {}) => {
    const layers = { categories: ['a'], groups: [null], cells: [{ x: 'a', group: null, y: 1, n }], points: Array.from({ length: n }, (_, i) => ({ x: 'a', group: null, y: i, offset: 0 })) };
    const plain = Plot.dot([], {}).render;
    const { marks } = chartBuilderSpec(Plot, { colors: { series: ['#123456'], text: '#000' } }, { kind: 'summary', layers, dense: true, xLabel: '', yLabel: '', options: { summaryPoints: true }, ...more });
    return marks.flat().filter((mark) => mark?.ariaLabel === 'dot' && mark.render !== plain).length;
  };
  assert.deepEqual([drawn(DENSE_FROM), drawn(DENSE_FROM + 1), drawn(DENSE_FROM + 1, { dense: false })], [0, 1, 0]);
  assert.equal(drawn(DENSE_FROM + 1, { options: { summaryPoints: true, orientation: 'horizontal' } }), 1);
  assert.equal(RESULT_FIGURE_TEXTS.denseNote.length, 8);
});
