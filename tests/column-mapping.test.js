import test from 'node:test';
import assert from 'node:assert/strict';
import { columnMappingByName, remapOptionColumns } from '../src/services/column-mapping.js';

const record = { inputSnapshot: { dataset: { variables: [{ id: 'old-score', name: 'Score' }, { id: 'old-group', name: 'Group' }, { id: 'old-age', name: 'Age' }] } } };
const current = { variables: [{ id: 'new-score', name: 'Score' }, { id: 'new-group', name: 'Group' }, { id: 'new-age', name: 'Age', excluded: true }] };

test('columns are matched by name; excluded or missing columns are not', () => {
  assert.deepEqual([...columnMappingByName(record, current)], [['old-score', 'new-score'], ['old-group', 'new-group']]);
});

test('column ids in the settings are replaced, also inside arrays; other values stay', () => {
  const mapping = columnMappingByName(record, current);
  const { options, changedKeys } = remapOptionColumns({ outcomeVariable: 'old-score', predictors: ['old-group', 'x'], method: 'welch', level: 0.95 }, mapping);
  assert.deepEqual(options, { outcomeVariable: 'new-score', predictors: ['new-group', 'x'], method: 'welch', level: 0.95 });
  assert.deepEqual(changedKeys, ['outcomeVariable', 'predictors']);
});
