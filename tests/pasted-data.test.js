import test from 'node:test';
import assert from 'node:assert/strict';
import { formatOfPasted, pastedFormat, readJsonTable } from '../src/services/pasted-data.js';
import { buildImportedRows, makeVariables, readByExtension } from '../src/services/rstats-io.js';
import { textFile } from '../src/services/text-export.js';

const extensionOf = (text) => pastedFormat(text).extension;
const namesAndRows = (text) => {
  const { columns, data, nrow } = readJsonTable(text);
  return [columns.map(({ label }) => label), Array.from({ length: nrow }, (_, i) => columns.map(({ name }) => data[name][i]))];
};
function imported(text) {
  const { result, kind } = readByExtension(null, new TextEncoder().encode(text), 'json');
  const variables = makeVariables(result, kind);
  return { variables, ...buildImportedRows(result, variables, kind) };
}

test('CSV and TSV are told by what separates every line', () => {
  assert.equal(extensionOf('a,b\n1,2'), 'csv');
  assert.equal(extensionOf('a\tb\n1\t2'), 'tsv');
  assert.equal(extensionOf('name\tnote\nA\tx, y\nB\tz'), 'tsv');
  assert.equal(extensionOf('name,note\nA,"x\ty"\nB,"two\nlines, here"'), 'csv');
  assert.equal(extensionOf('score\n1\n2'), 'tsv');
  assert.equal(extensionOf('[mg],dose\n1,2'), 'csv');
  assert.deepEqual(pastedFormat('a;b\n1;2'), { extension: 'csv', options: { delimited: { sep: ';' } } });
  assert.equal(extensionOf('a;b\n1,5;2,5\n3,1;4,2'), 'csv2');
});

test('the usual ways to write a table as JSON give the same table', () => {
  const table = [['a', 'b'], [[1, 'x'], [2, 'y']]];
  for (const text of [
    '[{"a":1,"b":"x"},{"a":2,"b":"y"}]',
    '{"a":1,"b":"x"}\n{"a":2,"b":"y"}\n',
    '{"a":[1,2],"b":["x","y"]}',
    '[["a","b"],[1,"x"],[2,"y"]]',
    '{"columns":["a","b"],"index":[0,1],"data":[[1,"x"],[2,"y"]]}',
    '{"a":{"0":1,"1":2},"b":{"0":"x","1":"y"}}',
    '{"total":2,"data":[{"a":1,"b":"x"},{"a":2,"b":"y"}]}',
  ]) {
    assert.equal(extensionOf(text), 'json', text);
    assert.deepEqual(namesAndRows(text), table, text);
  }
  assert.deepEqual(namesAndRows('[{"id":1,"at":{"x":2}},{"id":2,"z":[1]}]'), [['id', 'at.x', 'z'], [[1, 2, null], [2, null, '[1]']]]);
});

test('broken JSON and JSON without a table are refused', () => {
  assert.deepEqual(pastedFormat('[{"a": 1}, {"a"'), { problem: 'badJson' });
  assert.deepEqual(pastedFormat('{"a": 1}'), { problem: 'noTable' });
  assert.deepEqual(pastedFormat('  '), { problem: 'noTable' });
});

test('the types are those of the JSON values', () => {
  const { variables, rows } = imported('[{"n":1,"d":1.5,"code":"007","ok":true},{"n":null,"d":2,"code":"010","ok":false}]');
  assert.deepEqual(variables.map(({ name, type }) => [name, type]), [['n', 'integer'], ['d', 'number'], ['code', 'text'], ['ok', 'text']]);
  assert.deepEqual([rows[0].code, rows[0].ok, rows[1].n], ['007', 'TRUE', null]);
});

test('an exported JSON comes back with the information on its columns', () => {
  const variables = [
    { id: 'a', name: '体重 (kg)', label: 'Weight', type: 'number', role: 'continuous', missingCodes: ['-9'], missingRange: { low: 900, high: 999 } },
    { id: 'b', name: 'grade', label: 'grade', type: 'factor', role: 'ordinal', levels: ['low', 'high'], excluded: true },
    { id: 'c', name: 'empty', label: 'empty', type: 'integer', role: 'nominal' },
  ];
  const rows = [{ '体重 (kg)': 60.5, grade: 'high', empty: null, __sourceRowName: 'p1' }, { '体重 (kg)': -9, grade: 'low', empty: null, __sourceRowName: 'p2' }];
  const back = imported(textFile({ name: 'T', variables, rows }, 'json', { includeRowNames: true }).text);
  back.variables.forEach(({ id, source, sourceName, ...variable }, index) => {
    const { id: _, ...before } = variables[index];
    assert.deepEqual(variable, before);
  });
  assert.deepEqual(back.rows.map(({ __rowId, ...row }) => row), rows);
});

test('YAML is told by its first lines, when there is a table in it', async () => {
  const of = async (text) => (await formatOfPasted(text)).extension;
  assert.equal(await of('- { a: 1, b: x }\n- { a: 2, b: y }'), 'yaml');
  assert.equal(await of('# doses\n---\n- a: 1\n  b: x\n- a: 2\n  b: y\n'), 'yaml');
  assert.equal(await of('a: [1, 2]\nb: [3, 4]\n'), 'yaml');
  assert.equal(await of('name: trial\nrows:\n  - { a: 1 }\n  - { a: 2 }\n'), 'yaml');
  // Other text with a colon or a dash stays what it is.
  assert.equal(await of('time: h,dose\n1,2'), 'csv');
  assert.equal(await of('at\tnote\n10:30\tb: c'), 'tsv');
  assert.equal(await of('- 1,2\n- 3,4'), 'csv');
  assert.equal(await of('{"a": [1, 2]}'), 'json');
});
