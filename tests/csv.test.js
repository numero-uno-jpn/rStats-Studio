import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, serializeCsv } from '../src/data/csv.js';

test('parses quoted commas, escaped quotes, and embedded newlines', () => {
  const dataset = parseCsv('Name,Note\r\nA,"comma, and ""quote"""\r\nB,"two\nlines"');
  assert.equal(dataset.rows[0].Note, 'comma, and "quote"');
  assert.equal(dataset.rows[1].Note, 'two\nlines');
});

test('detects semicolon and tab delimiters', () => {
  assert.deepEqual(parseCsv('x;y\n1;2').rows[0], { __rowId: '1', x: 1, y: 2 });
  assert.deepEqual(parseCsv('x\ty\n1\t2').rows[0], { __rowId: '1', x: 1, y: 2 });
});

test('preserves leading-zero identifiers as text', () => {
  const dataset = parseCsv('Patient ID,Value\n00123,2\n00456,3');
  assert.equal(dataset.variables[0].type, 'text');
  assert.equal(dataset.rows[0]['Patient ID'], '00123');
});

test('rejects duplicate headers and unclosed quoted fields', () => {
  assert.throws(() => parseCsv('x,x\n1,2'), /unique/);
  assert.throws(() => parseCsv('x\n"unterminated'), /unclosed/);
});

test('serializes and reparses data without losing quoted text', () => {
  const source = parseCsv('id,comment,value\nA,"line 1, line 2",2');
  const csv = serializeCsv(source).join('\r\n');
  const restored = parseCsv(csv);
  assert.equal(restored.rows[0].comment, 'line 1, line 2');
  assert.equal(restored.rows[0].value, 2);
});
test('keeps imported id columns separate from internal row identity', () => {
  const dataset = parseCsv('id,__rowId,score\nA,external,0\nB,external2,');
  assert.equal(dataset.rows[0].id, 'A');
  assert.equal(dataset.rows[0]['__rowId (data)'], 'external');
  assert.notEqual(dataset.rows[0].__rowId, 'external');
  assert.equal(dataset.rows[0].score, 0);
  assert.equal(dataset.rows[1].score, null);
});