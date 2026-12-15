import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPngExportDimensions,
  MAX_PNG_EXPORT_PIXELS,
  MAX_PNG_EXPORT_DIMENSION,
} from '../src/services/chart-export.js';

test('PNG export keeps ordinary charts at double resolution', () => {
  assert.deepEqual(getPngExportDimensions(640, 320), {
    width: 1280,
    height: 640,
    scale: 2,
  });
});

test('PNG export caps pixel area for very large charts', () => {
  const dimensions = getPngExportDimensions(12000, 12000);
  assert.ok(dimensions.scale < 2);
  assert.ok(dimensions.width * dimensions.height <= MAX_PNG_EXPORT_PIXELS);
  assert.ok(dimensions.width <= MAX_PNG_EXPORT_DIMENSION);
  assert.ok(dimensions.height <= MAX_PNG_EXPORT_DIMENSION);
});

test('PNG export caps the longest canvas dimension for extreme aspect ratios', () => {
  const dimensions = getPngExportDimensions(100000, 100);
  assert.equal(dimensions.width, MAX_PNG_EXPORT_DIMENSION);
  assert.ok(dimensions.height >= 1);
  assert.ok(dimensions.width * dimensions.height <= MAX_PNG_EXPORT_PIXELS);
});

test('PNG export rejects invalid SVG dimensions', () => {
  for (const [width, height] of [[0, 10], [10, 0], [-1, 10], [10, Infinity], [NaN, 10]]) {
    assert.throws(() => getPngExportDimensions(width, height), /positive finite numbers/);
  }
});
