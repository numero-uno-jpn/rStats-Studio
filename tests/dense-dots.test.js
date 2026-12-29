import test from 'node:test';
import assert from 'node:assert/strict';
import * as Plot from '@observablehq/plot';
import { blended, crowded, darkness, DENSE_FROM, densePlot, overlaps } from '../src/charts/dense-dots.js';
import { POINT_DRAWINGS } from '../src/composables/usePointDrawing.js';
import { pointDrawingMessages } from '../src/i18n/point-drawing.js';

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

test('where groups overlap, their colours are mixed by their numbers of points', () => {
  const pixels = blended([{ rgb: [200, 0, 0], count: Uint32Array.of(1, 3, 0) }, { rgb: [0, 0, 200], count: Uint32Array.of(0, 1, 0) }], (n) => n / 10, new Uint8ClampedArray(12));
  assert.deepEqual([...pixels], [200, 0, 0, 26, 150, 0, 50, 102, 0, 0, 0, 0]);
});

test('more than 1,000 like points are an image; points with a size, shape or colour of their own are drawn by Plot', () => {
  // Plot, with the given `render` kept apart from its own.
  const Plain = { dot: (data, { render, ...options } = {}) => Object.assign(Plot.dot(data, options), { given: render }) };
  const drawn = (options, { n = DENSE_FROM + 1, drawing } = {}) => {
    const mark = densePlot(Plain, { text: '#000', drawing }).dot(Array.from({ length: n }, (_, i) => ({ x: i, g: i % 2 ? 'a' : 'b' })), { x: 'x', y: 'x', ...options });
    if (!mark.given) return 'setting';
    const index = Uint32Array.from({ length: n }, (_, i) => i);
    const values = { x: index, y: index, ...(options.fill === 'x' ? { fill: [...index].map(String) } : {}) };
    // An image starts from a layer without points.
    let points = 0;
    const next = (rows) => { points = rows.length; if (!points) throw new Error('image'); return null; };
    try { mark.given(index, {}, values, {}, { document: {} }, next); } catch (error) { if (error.message !== 'image') throw error; }
    return points ? 'plot' : 'image';
  };
  assert.deepEqual([drawn({ fill: 'red' }), drawn({ stroke: 'red' }), drawn({ fill: 'red' }, { drawing: 'clear' })], ['image', 'image', 'image']);
  assert.equal(drawn({ fill: 'red' }, { n: DENSE_FROM }), 'plot');
  assert.deepEqual([drawn({ r: 'x' }), drawn({ symbol: 'g' }), drawn({ fill: 'x' })], ['plot', 'plot', 'plot']);
  assert.equal(drawn({ fill: 'red' }, { drawing: 'each' }), 'setting');
});

test('the setting has its words in every language', () => {
  assert.deepEqual(Object.keys(pointDrawingMessages), ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR']);
  for (const words of Object.values(pointDrawingMessages)) for (const key of ['label', 'hint', 'note', ...POINT_DRAWINGS]) assert.ok(words[key], key);
});
