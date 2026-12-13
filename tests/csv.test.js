import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, serializeCsv, serializeTsv } from '../src/data/csv.js';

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

test('TSV export quotes tabs, quotes, and embedded newlines and round-trips text whitespace', () => {
  const dataset = {
    variables: [{ id: 'v1', name: 'Name' }, { id: 'v2', name: 'Note' }, { id: 'v3', name: 'Score' }],
    rows: [
      { Name: '  Alice  ', Note: 'contains\ttab and "quotes"\nsecond line', Score: 0 },
      { Name: 'Bob', Note: null, Score: 12.5 },
    ],
  };
  const tsv = serializeTsv(dataset).join('\r\n');
  assert.match(tsv, /"contains\ttab and ""quotes""\nsecond line"/);
  const restored = parseCsv(tsv);
  assert.equal(restored.rows[0].Name, '  Alice  ');
  assert.equal(restored.rows[0].Note, 'contains\ttab and "quotes"\nsecond line');
  assert.equal(restored.rows[0].Score, 0);
  assert.equal(restored.rows[1].Note, null);
});

test('CSV export quotes delimiter and preserves leading and trailing spaces in text cells', () => {
  const dataset = {
    variables: [{ id: 'v1', name: 'Comment' }, { id: 'v2', name: 'Value' }],
    rows: [{ Comment: '  keep spaces, commas, and "quotes"  ', Value: 1 }],
  };
  const csv = serializeCsv(dataset).join('\r\n');
  assert.match(csv, /"  keep spaces, commas, and ""quotes""  "/);
  const restored = parseCsv(csv);
  assert.equal(restored.rows[0].Comment, '  keep spaces, commas, and "quotes"  ');
  assert.equal(restored.rows[0].Value, 1);
});
