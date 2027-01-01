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

test('CSV and TSV export optionally preserve source row names as the first column', () => {
  const dataset = {
    variables: [{ id: 'v1', name: 'score', type: 'number' }],
    rows: [
      { __rowId: 'internal-1', __sourceRowName: 'case-A', score: 2.5 },
      { __rowId: 'internal-2', __sourceRowName: 'case,B', score: 4 },
      { __rowId: 'internal-3', score: 6 },
      { __rowId: 'internal-4', __sourceRowName: '', score: 8 },
    ],
  };
  for (const [serialize, delimiter] of [[serializeCsv, ','], [serializeTsv, '\t']]) {
    const text = serialize(dataset, { includeRowNames: true }).join('\r\n');
    const restored = parseCsv(text, delimiter);
    assert.equal(restored.variables.length, 2);
    assert.equal(restored.rows[0]['Variable 1'], 'case-A');
    assert.equal(restored.rows[0].score, 2.5);
    assert.equal(restored.rows[1]['Variable 1'], 'case,B');
    assert.equal(restored.rows[2]['Variable 1'], null);
    assert.equal(restored.rows[3]['Variable 1'], '');
  }
  assert.equal(serializeCsv(dataset).length, dataset.rows.length + 1);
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

test('CSV parser preserves quoted empty observations and whitespace-only text values', () => {
  const restored = parseCsv('id,note\n001,""\n002,"  keep spaces  "');
  assert.equal(restored.rows.length, 2);
  assert.equal(restored.rows[0].note, '');
  assert.equal(restored.rows[1].note, '  keep spaces  ');
});

test('CSV delimiter detection handles a quoted multiline header', () => {
  const restored = parseCsv('"subject,\nidentifier";score\n"001";4.5');
  assert.equal(restored.rows.length, 1);
  assert.equal(restored.variables[0].name, 'subject,\nidentifier');
  assert.equal(restored.rows[0].score, 4.5);
});

test('CSV parser rejects quotes embedded in unquoted fields and trailing garbage after quotes', () => {
  assert.throws(() => parseCsv('a,b\nab"cd,2'), /quote inside an unquoted field/);
  assert.throws(() => parseCsv('a,b\n"ab"x,2'), /unexpected characters after a quoted field/);
});

test('CSV and TSV serialization preserve leading/trailing whitespace and Unicode', () => {
  const dataset = {
    variables: [{ id: 'v1', name: '識別子' }, { id: 'v2', name: '備考' }],
    rows: [{ __rowId: 'r1', 識別子: '  0008 ', 備考: ' 東京・大阪 ' }],
  };
  const csv = parseCsv(serializeCsv(dataset).join('\n'));
  assert.equal(csv.rows[0]['識別子'], '  0008 ');
  assert.equal(csv.rows[0]['備考'], ' 東京・大阪 ');
  const tsv = parseCsv(serializeTsv(dataset).join('\n'), '\t');
  assert.equal(tsv.rows[0]['識別子'], '  0008 ');
  assert.equal(tsv.rows[0]['備考'], ' 東京・大阪 ');
});

test('CSV round trip distinguishes missing values from explicit empty strings', () => {
  const dataset = {
    // Alone in its line a missing value is written as "" as well, or readers would skip the line (uneven-lines.test.js).
    variables: [{ id: 'v1', name: 'value', type: 'text', role: 'nominal' }, { id: 'v2', name: 'n', type: 'number', role: 'continuous' }],
    rows: [
      { __rowId: 'r1', value: null, n: 1 },
      { __rowId: 'r2', value: '', n: 2 },
    ],
  };
  const restored = parseCsv(serializeCsv(dataset).join('\n'));
  assert.equal(restored.rows.length, 2);
  assert.equal(restored.rows[0].value, null);
  assert.equal(restored.rows[1].value, '');
});

test('CSV parser accepts a UTF-8 BOM and both LF and CRLF record separators', () => {
  const lf = parseCsv('\uFEFFid,score\n001,0.25\n002,1e-7');
  const crlf = parseCsv('\uFEFFid,score\r\n001,0.25\r\n002,1e-7');
  assert.equal(lf.rows.length, 2);
  assert.equal(crlf.rows.length, 2);
  assert.equal(lf.rows[1].score, 1e-7);
  assert.equal(crlf.rows[1].score, 1e-7);
});

test('CSV and TSV round trips preserve IEEE-754 values including negative zero', () => {
  const values = [Number.MIN_VALUE, Number.MAX_VALUE, Number.EPSILON, 0.1 + 0.2, -0];
  const dataset = {
    variables: values.map((_, index) => ({ id: 'v' + index, name: 'v' + index, type: 'number' })),
    rows: [Object.fromEntries([['__rowId', 'r1'], ...values.map((value, index) => ['v' + index, value])])],
  };
  for (const [serialize, delimiter] of [[serializeCsv, ','], [serializeTsv, '\t']]) {
    const restored = parseCsv(serialize(dataset).join('\r\n'), delimiter);
    values.forEach((value, index) => {
      const actual = restored.rows[0]['v' + index];
      assert.ok(Object.is(actual, value), 'value at column ' + index + ' should round-trip exactly');
    });
  }
});
