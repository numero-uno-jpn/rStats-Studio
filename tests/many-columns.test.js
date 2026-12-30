import assert from 'node:assert/strict';
import test from 'node:test';
import { columnTitle, columnTitles } from '../src/services/column-title.js';
import { nameMatcher } from '../src/services/many-columns.js';

test('columns are found by every word, whatever the case and the width', () => {
  const matches = nameMatcher(' ＡＧＥ  2 ');
  assert.ok(matches('age_at_visit2', undefined));
  assert.ok(matches('x1', 'Age (visit 2)'));
  assert.ok(!matches('age_at_visit1', 'Age'));
  assert.ok(nameMatcher('  ')('anything'));
});

test('the titles of the columns: all at once, as one at a time', () => {
  const list = [['a.b', 'a b'], ['a.b.1', 'a b'], ['c.d', 'c d'], ['c d', undefined], ['e.f', 'e f'], ['plain', undefined], ['g', 'g']].map(([name, label], id) => ({ id: String(id), name, label }));
  assert.deepEqual([...columnTitles(list).values()], ['a.b', 'a.b.1', 'c.d', 'c d', 'e f', 'plain', 'g']);
  for (const item of list) assert.equal(columnTitle(item, list), columnTitles(list).get(item.id));
});

test('the titles of 16,384 columns do not take the square of their number', () => {
  const list = Array.from({ length: 16384 }, (_, i) => ({ id: `v${i}`, name: `col.${i}.`, label: `col (${i})` }));
  const start = performance.now();
  columnTitles(list);
  assert.ok(performance.now() - start < 1000);
});
