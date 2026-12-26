import { inflateSync } from 'node:zlib';
import { drawnPx, dpiOf, MAX_PRINT_PIXELS, printScale, withResolution } from '../src/services/figure-size.js';
import { FIGURE_SAVE_WORDS } from '../src/i18n/figure-save.js';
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

test('a figure is drawn so that its 12 px text prints at 8 pt, and reaches the resolution asked for', () => {
  assert.equal(drawnPx(85), 361);
  assert.equal(drawnPx(170), 723);
  const { width } = getPngExportDimensions(361, 300, printScale(361, 85, 300), MAX_PRINT_PIXELS);
  assert.equal(width, 1004);
  // A full page at 600 dpi stays below the limit.
  const page = getPngExportDimensions(723, 980, printScale(723, 170, 600), MAX_PRINT_PIXELS);
  assert.ok(Math.abs(dpiOf(page.width, 170) - 600) < 1);
});

test('the resolution is written into the PNG, and its picture is left as it was', () => {
  const png = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
  const out = Buffer.from(withResolution(png, 300));
  assert.equal(out.length, png.length + 21);
  assert.equal(out.toString('latin1', 37, 41), 'pHYs');
  assert.equal(out.readUInt32BE(41), 11811);
  assert.equal(out[49], 1);
  // The checksum of a chunk known to be right: 300 dpi, as other programs write it.
  assert.equal(out.readUInt32BE(50).toString(16), '78a53f76');
  assert.deepEqual(out.subarray(54), Buffer.from(png.subarray(33)));
  assert.equal(inflateSync(out.subarray(out.indexOf('IDAT') + 4, out.indexOf('IEND') - 8)).length, 5);
});

test('the dialog for printed figures speaks every language, with the same places for the numbers', () => {
  for (const [key, texts] of Object.entries(FIGURE_SAVE_WORDS)) {
    assert.equal(texts.length, 8, key);
    const places = (text) => [...text.matchAll(/\{\w+\}/g)].map(String).sort().join();
    texts.forEach((text) => { assert.ok(text, key); assert.equal(places(text), places(texts[0]), key); });
  }
});
