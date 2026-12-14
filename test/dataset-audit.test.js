import assert from 'node:assert/strict';
import test from 'node:test';
import { appendDatasetAuditEntry, createDatasetAuditEntry, filterDatasetAuditEntries } from '../src/services/dataset-audit.js';

test('audit events record change structure without cell contents or row identifiers', () => {
  const before = {
    id: 'dataset-1', name: 'Study', revision: 1,
    variables: [{ id: 'salary-id', name: 'salary', type: 'number', role: 'continuous' }],
    rows: [{ __rowId: 'private-row-id', salary: 'PRIVATE_BEFORE_VALUE' }],
  };
  const after = { ...before, revision: 2, rows: [{ __rowId: 'private-row-id', salary: 'PRIVATE_AFTER_VALUE' }] };
  const entry = createDatasetAuditEntry(before, after, {
    id: 'audit-1', timestamp: 123, summary: { changedColumnNames: ['salary'] },
    rowDiff: { unknown: false, changedRowIds: ['private-row-id'], changedColumnIds: ['salary-id'] },
    metadataDiff: { unknown: false, changedMetadataIds: [] },
  });
  const serialized = JSON.stringify(entry);
  assert.equal(entry.valuePolicy, 'metadata-only');
  assert.equal(entry.changes[0].type, 'cell-changes');
  assert.equal(entry.changes[0].count, 1);
  assert.equal(serialized.includes('PRIVATE_BEFORE_VALUE'), false);
  assert.equal(serialized.includes('PRIVATE_AFTER_VALUE'), false);
  assert.equal(serialized.includes('private-row-id'), false);
  assert.equal(filterDatasetAuditEntries([entry], { query: 'PRIVATE_BEFORE_VALUE' }).length, 0);
  assert.equal(filterDatasetAuditEntries([entry], { query: 'salary' }).length, 1);
});

test('audit log append enforces retention and clones incoming entries', () => {
  const first = { id: '1', action: 'edit', changes: [{ type: 'cell-changes', count: 1 }] };
  const second = { id: '2', action: 'undo', changes: [{ type: 'row-added' }] };
  const third = { id: '3', action: 'redo', changes: [{ type: 'row-removed' }] };
  const log = appendDatasetAuditEntry([first, second], third, { limit: 2 });
  assert.deepEqual(log.map((entry) => entry.id), ['2', '3']);
  third.changes[0].type = 'mutated';
  assert.equal(log[1].changes[0].type, 'row-removed');
});
