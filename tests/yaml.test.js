// Files in YAML (services/yaml.js, docs/UI_SPECIFICATION.ja.md §81): what is written is read again as it was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createProjectSnapshot, parseProjectSnapshot } from '../src/services/project-file.js';
import { readYaml, writeYaml } from '../src/services/yaml.js';

const same = async (value) => assert.deepEqual(await readYaml(writeYaml(value)), value);

test('values that YAML could take for something else stay what they are', async () => {
  const texts = ['', ' ', 'no', 'Yes', 'null', '~', '12', '1e3', '0x1f', '.5', '2026-01-02', '10:30', '- a', 'a: b', 'a #b', '#a', '[x', '{x', 'x]', '"q"', "it's", '`体重 (kg)`', '体重 (kg)', 'a\\b', '\t', '\r', '\u2028', '\ufeff', '&a', '*a', '!a', '%a', '@a', '|', '>', '?', '<<', '😀', '👩‍⚕️'];
  await same(texts);
  await same(Object.fromEntries(texts.map((text, index) => [text, index])));
  await same([0, -1.5, 1e-7, 1e21, 5e-324, NaN, Infinity, -Infinity, null, true, false, [], {}, [[]], [{}]]);
});

test('texts of several lines, long lists and long names', async () => {
  await same({ a: ['one\ntwo', '\n\tWelch t-test\n\n  t = 2\n', 'end\n\n', '\n', ' \n ', 'a \nb', '  first\nsecond', 'a\n '] });
  await same({ deep: { list: Array.from({ length: 80 }, (_, i) => i * 1.5), next: 1 }, words: Array.from({ length: 60 }, (_, i) => `level ${i}`) });
  await same({ ['x'.repeat(1500)]: { ['y'.repeat(1100)]: 'z'.repeat(3000) }, rows: [{ ['w'.repeat(1100)]: 1 }, { a: 2 }] });
});

test('one row of data in a line, and a comment at the top', () => {
  assert.equal(writeYaml({ name: 'Trial A', rows: [{ id: 1, sex: 'no' }, { id: 2, sex: 'F' }] }, { comment: 'one\ntwo' }),
    '# one\n# two\nname: Trial A\nrows:\n  - { id: 1, sex: "no" }\n  - { id: 2, sex: F }\n');
});

test('a project comes back from its file, with its checksum', async () => {
  const dataset = { id: 'd', name: 'A: b', revision: 3, variables: [{ id: 'v', name: '体重 (kg)', label: '', type: 'number', role: 'continuous' }], rows: [{ __rowId: 'r1', '体重 (kg)': 61.5 }, { __rowId: 'r2', '体重 (kg)': null }] };
  const notebook = [{ id: 'n', title: '1', comment: 'first\n  second\n', result: { p: 1e-12, upper: Infinity, text: '\n\tresult\n' } }];
  const project = createProjectSnapshot(dataset, notebook, { locale: 'ja' });
  const read = await readYaml(writeYaml(project, { comment: 'note' }));
  assert.deepEqual(read, project);
  assert.deepEqual(parseProjectSnapshot(read).notebook, notebook);
});
