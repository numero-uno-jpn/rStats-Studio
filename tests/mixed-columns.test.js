// Columns of numbers with some words among them: offered at the import (services/mixed-columns.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mixedColumns, withNumbers } from '../src/services/mixed-columns.js';
import { applyRowFilter, rowFilterExample } from '../src/services/row-filter.js';

const column = (name, type = 'text', role = 'nominal') => ({ id: name, name, type, role });
const data = (values, variable = column('x')) => ({ variables: [variable], rows: values.map((x) => ({ x })) });

test('a column is offered when most of its values are numbers', () => {
  const [found] = mixedColumns(data(['120', 'none', '１３０', null, 'none', '1,200']));
  assert.deepEqual(found, { id: 'x', name: 'x', count: 2, examples: ['none'] });
  assert.deepEqual(mixedColumns(data(['a', 'b', '1'])), []); // words
  assert.deepEqual(mixedColumns(data(['001', '002'])), []); // nothing would be lost: codes stay text
  assert.deepEqual(mixedColumns(data([1, 2], column('x', 'integer', 'continuous'))), []);
});

test('read as numbers, the words are missing and the data as read stay as they are', () => {
  const read = data(['120', 'none', '1.5', '7']);
  const { variables: [x], rows } = withNumbers(read, ['x']);
  assert.deepEqual(rows.map((row) => row.x), [120, null, 1.5, 7]);
  assert.deepEqual([x.type, x.role], ['number', 'continuous']);
  assert.equal(read.rows[1].x, 'none');
  assert.equal(withNumbers(read, []), read);
});

test('the example of the row filter works with the data shown', () => {
  const dataset = {
    variables: [column('No', 'integer', 'id'), column('Age group', 'integer', 'continuous'), column('Arm')],
    rows: [[1, 40, 'A'], [2, 50, 'B'], [3, 60, 'A']].map(([No, age, Arm]) => ({ No, 'Age group': age, Arm })),
  };
  const example = rowFilterExample(dataset);
  assert.equal(example, 'Age group >= 50 & Arm == "A"');
  assert.doesNotThrow(() => applyRowFilter(dataset.rows, dataset.variables, example));
  assert.match(rowFilterExample({ variables: [], rows: [] }), /age >= 40/);
});
