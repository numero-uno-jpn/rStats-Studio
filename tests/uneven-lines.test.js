// A delimited file with a line that has a value too many: no value may move to another column (services/rstats-io.js), and
// what the reader says of such lines is in the language of the screen (i18n/import-warnings.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { importText } from '../src/i18n/import-warnings.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { readDataFile } from '../src/services/rstats-io.js';

async function read(text, name = 'a.csv', options = {}) {
  const { variables, rows, importMetadata } = await readDataFile({ name, arrayBuffer: async () => new TextEncoder().encode(text).buffer }, options);
  return { names: variables.map((variable) => variable.name), types: variables.map(({ type }) => type), rows: rows.map((row) => variables.map((variable) => row[variable.name])), rowNames: importMetadata.rowNames, warnings: importMetadata.warnings };
}

test('a line with a value too many among the first ones leaves every value in its column', async () => {
  for (const [name, sep] of [['a.csv', ','], ['a.tsv', '\t'], ['a.csv2', ';']]) {
    const found = await read('id,x\n1,2\n3,4,5\n6,7\n'.replaceAll(',', sep), name);
    assert.deepEqual(found, { names: ['id', 'x', 'V3'], types: ['integer', 'integer', 'integer'], rows: [[1, 2, null], [3, 4, 5], [6, 7, null]], rowNames: null, warnings: ['line 3 has more fields than the 2 columns: the columns V3 were added'] }, name);
  }
  // As a later line is read by the reader itself.
  const later = await read(`id,x\n${[1, 2, 3, 4, 5, 6].map((i) => `${i},${i}`).join('\n')}\n7,8,9\n`);
  assert.deepEqual([later.names, later.rows.at(-1), later.warnings], [['id', 'x', 'V3'], [7, 8, 9], ['line 8 has more fields than the 2 columns: the columns V3 were added']]);
});

test('names with other signs, leading zeros and breaks within quotes stay as they are', async () => {
  const { names, rows, warnings } = await read('my id,a (kg)\n001,2,"x\ny"\n003,4\n');
  assert.deepEqual(names, ['my id', 'a (kg)', 'V3']);
  assert.deepEqual(rows.map((row) => row.slice(0, 2)), [['001', 2], ['003', 4]]);
  assert.match(rows[0][2], /^x\ny$/);
  assert.ok(!rows[1][2]);
  assert.equal(warnings.length, 1);
});

test('row names, where every line has one value more, and what was asked for stay', async () => {
  const named = await read('"a","b"\n"r1",5,6\n"r2",7,8\n');
  assert.deepEqual([named.names, named.rows, named.rowNames, named.warnings], [['a', 'b'], [[5, 6], [7, 8]], ['r1', 'r2'], []]);
  const open = await read('a,b\nr1,5,\nr2,7,8\n');
  assert.deepEqual([open.names, open.rows, open.rowNames], [['a', 'b'], [[5, null], [7, 8]], ['r1', 'r2']]);
  const trailing = await read('id,x\n1,2,\n2,3,\n');
  assert.deepEqual([trailing.names, trailing.rows], [['id', 'x'], [[1, 2], [2, 3]]]);
  const asked = await read('id,x\n1,2\n3,4,5\n', 'a.csv', { delimited: { rowNames: 1 } });
  assert.deepEqual(asked.rowNames, ['1', '3']);
});

test('what the readers say is in every language, with the lines and names', async () => {
  const messages = [
    'line 8 has more fields than the 2 columns: the columns V3 were added', 'lines 2, 3, 4, 5, 6 and 4 more have more fields than the 2 columns: the columns V3 to V4 were added',
    'the first lines have 4 fields but there are 2 names: the other columns were named V3 to V4', 'line 3 has fewer than 3 fields: the others were read as missing (as fill does)',
    'a quote is never closed (line 2): it was read as a character', 'Every row ends with a separator that the header does not have; the empty last column was left out.',
    'Kept as text, because numbers would lose leading zeros or digits: id', '3 user-missing value(s) were normalized to missing; original codes are retained in row import metadata.',
    '2 non-finite numeric value(s) were converted to missing; original values are retained in row import metadata.', 'no lines available in input',
    'Unsupported file type: .pdf. Supported: CSV, TSV.', 'XLSX: ZIP end-of-central-directory record was not found.',
  ];
  for (const message of messages) {
    const said = RESULT_TABLE_LOCALES.map((locale) => importText(message, locale));
    assert.equal(new Set(said).size, RESULT_TABLE_LOCALES.length, message);
    for (const text of said) assert.doesNotMatch(text, /[{}]|undefined/, text);
  }
  assert.match(importText(messages[0], 'ja'), /8 行目.*V3/);
  assert.match(importText(messages[1], 'ja'), /2, 3, 4, 5, 6, … 行目.*V3–V4/);
  assert.equal(importText('something else', 'ja'), 'something else');
});
