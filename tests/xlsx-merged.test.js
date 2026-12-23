import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { mergedCellsNote } from '../src/i18n/data-reshape.js';
import { mergedCells } from '../src/services/xlsx-merged.js';

const bytes = async (name) => { const file = Buffer.from(await readFile(new URL(`./fixtures/reader/${name}.xlsx.base64`, import.meta.url), 'utf8'), 'base64'); return file.buffer.slice(file.byteOffset, file.byteOffset + file.length); };

test('the merged cells of the chosen sheet are found, and only those', async () => {
  const file = await bytes('merged');
  assert.deepEqual(await mergedCells(file, 'Visits & notes'), ['A2:A3', 'A4:A5']);
  assert.deepEqual(await mergedCells(file, 'Plain'), []);
  assert.deepEqual(await mergedCells(file, 'None'), []);
  assert.deepEqual(await mergedCells(await bytes('clinical'), 'Sheet1'), []);
  assert.deepEqual(await mergedCells(new ArrayBuffer(5), 'Sheet1'), []);
});

test('the note names some of the ranges, and how many there are when it is cut', () => {
  assert.equal(mergedCellsNote({}, 'ja'), '');
  assert.match(mergedCellsNote({ mergedCells: { count: 1, ranges: ['A2:A3'] } }, 'ja'), /\(A2:A3\)。値は左上のセルだけ/);
  assert.match(mergedCellsNote({ mergedCells: { count: 9, ranges: ['A2:A3', 'A4:A5'] } }, 'en'), /\(A2:A3, A4:A5, … \(9\)\)/);
});
