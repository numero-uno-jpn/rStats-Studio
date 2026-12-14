import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, serializeCsv, serializeTsv } from '../src/data/csv.js';

test('CSV export and import preserve quoted delimiters, quotes, and embedded CRLF', () => {
  const dataset = {
    id: 'roundtrip',
    variables: [
      { id: 'v1', name: 'subject_id', type: 'text', role: 'id' },
      { id: 'v2', name: 'note', type: 'text', role: 'nominal' },
      { id: 'v3', name: 'score', type: 'number', role: 'continuous' },
    ],
    rows: [
      { __rowId: 'r1', subject_id: '001', note: 'comma, tab\t and "quote"', score: 1.25 },
      { __rowId: 'r2', subject_id: '002', note: 'first line\r\nsecond line', score: -0.5 },
    ],
  };
  const csv = serializeCsv(dataset).join('\r\n');
  const restored = parseCsv(csv);
  assert.equal(restored.rows.length, 2);
  assert.equal(restored.rows[0].subject_id, '001');
  assert.equal(restored.rows[0].note, 'comma, tab\t and "quote"');
  assert.equal(restored.rows[0].score, 1.25);
  assert.equal(restored.rows[1].subject_id, '002');
  assert.equal(restored.rows[1].note, 'first line\r\nsecond line');
  assert.equal(restored.rows[1].score, -0.5);
});

test('CSV parser preserves observations whose fields are all empty', () => {
  const restored = parseCsv('subject_id,score\r\n001,\r\n002,\r\n003,4.5');
  assert.equal(restored.rows.length, 3);
  assert.equal(restored.rows[0].subject_id, '001');
  assert.equal(restored.rows[0].score, null);
  assert.equal(restored.rows[1].subject_id, '002');
  assert.equal(restored.rows[1].score, null);
  assert.equal(restored.rows[2].score, 4.5);
});

test('CSV parser skips only physically empty lines, not delimiter-only records', () => {
  const restored = parseCsv('id,value\n\n001,\n\n,\n002,ok');
  assert.equal(restored.rows.length, 3);
  assert.equal(restored.rows[0].id, '001');
  assert.equal(restored.rows[1].id, null);
  assert.equal(restored.rows[1].value, null);
  assert.equal(restored.rows[2].id, '002');
});

test('TSV serializer quotes tabs, quotes, and multiline values', () => {
  const dataset = {
    variables: [{ id: 'v1', name: 'id' }, { id: 'v2', name: 'note' }],
    rows: [{ __rowId: 'r1', id: '0007', note: 'a\tb "quoted"\nnext' }],
  };
  const restored = parseCsv(serializeTsv(dataset).join('\n'), '\t');
  assert.equal(restored.rows.length, 1);
  assert.equal(restored.rows[0].id, '0007');
  assert.equal(restored.rows[0].note, 'a\tb "quoted"\nnext');
});

test('CSV parser rejects rows wider than the header and unclosed quotes', () => {
  assert.throws(() => parseCsv('a,b\n1,2,3'), /more fields than the header/);
  assert.throws(() => parseCsv('a,b\n1,"unfinished'), /unclosed quoted field/);
});
