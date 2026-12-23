import test from 'node:test';
import assert from 'node:assert/strict';
import { appendDatasetAuditEntry, createDatasetAuditEntry, filterDatasetAuditEntries } from '../src/services/dataset-audit.js';

const before = {
  id: 'dataset-1', name: 'Study', revision: 4,
  variables: [{ id: 'v1', name: 'score', type: 'number' }, { id: 'v2', name: 'group', type: 'string' }],
  rows: [{ __rowId: 'r1', score: 10, group: 'A' }, { __rowId: 'r2', score: 20, group: 'B' }],
};

test('new audit events record cell-change counts but never copy cell contents or row identifiers', () => {
  const after = structuredClone(before);
  after.revision = 5;
  after.rows[0].score = 987654321;
  const entry = createDatasetAuditEntry(before, after, { timestamp: 7, id: 'audit-1' });
  assert.equal(entry.schemaVersion, 2);
  assert.equal(entry.valuePolicy, 'metadata-only');
  assert.deepEqual(entry.changes, [{
    type: 'cell-changes', count: 1, affectedRowCount: 1, affectedColumnCount: 1,
  }]);
  assert.equal(entry.fromRevision, 4);
  assert.equal(entry.toRevision, 5);
  assert.equal(entry.totalChanges, 1);
  assert.equal(JSON.stringify(entry).includes('10'), false);
  assert.equal(JSON.stringify(entry).includes('987654321'), false);
  assert.equal(JSON.stringify(entry).includes('r1'), false);
});

test('audit entry records row and column structure without row or cell payloads', () => {
  const after = {
    ...structuredClone(before),
    revision: 5,
    variables: [
      { id: 'v1', name: 'score_total', type: 'number' },
      { id: 'v3', name: 'site', type: 'string' },
    ],
    rows: [
      { __rowId: 'r1', score_total: 10, site: 'North' },
      { __rowId: 'r3', score_total: 30, site: 'South' },
    ],
  };
  const entry = createDatasetAuditEntry(before, after);
  const types = entry.changes.map((change) => change.type);
  assert.ok(types.includes('row-removed'));
  assert.ok(types.includes('row-added'));
  assert.ok(types.includes('column-removed'));
  assert.ok(types.includes('column-added'));
  assert.ok(types.includes('variable-metadata'));
  assert.equal(JSON.stringify(entry).includes('North'), false);
  assert.equal(JSON.stringify(entry).includes('South'), false);
  assert.equal(JSON.stringify(entry).includes('r3'), false);
  assert.ok(entry.changes.some((change) => change.type === 'column-added' && change.columns.length === 1));
});

test('audit entry captures row and column order changes using counts only', () => {
  const after = {
    ...structuredClone(before),
    rows: before.rows.slice().reverse(),
    variables: before.variables.slice().reverse(),
  };
  const entry = createDatasetAuditEntry(before, after);
  assert.ok(entry.changes.some((change) => change.type === 'row-order' && change.beforeCount === 2 && change.afterCount === 2));
  assert.ok(entry.changes.some((change) => change.type === 'column-order' && change.beforeCount === 2 && change.afterCount === 2));
  assert.equal(JSON.stringify(entry).includes('r1'), false);
});

test('dataset replacement is recorded as descriptors without copying dataset rows', () => {
  const source = structuredClone(before);
  source.rows[0].score = 987654321;
  const replacement = { ...source, id: 'dataset-2', name: 'Replacement' };
  const entry = createDatasetAuditEntry(source, replacement);
  assert.equal(entry.changes.length, 1);
  assert.equal(entry.changes[0].type, 'dataset-replaced');
  assert.equal(entry.changes[0].before.rowCount, 2);
  assert.equal(entry.changes[0].after.id, 'dataset-2');
  assert.equal(JSON.stringify(entry).includes('score'), false);
  assert.equal(JSON.stringify(entry).includes('987654321'), false);
});

test('large change counts are represented without copying cell values', () => {
  const after = structuredClone(before);
  after.rows[0].score = 11;
  after.rows[1].score = 21;
  const entry = createDatasetAuditEntry(before, after, { maxChanges: 1 });
  assert.equal(entry.totalChanges, 2);
  assert.equal(entry.changes.length, 1);
  assert.equal(entry.changes[0].count, 2);
  assert.equal(entry.truncated, false);
});

test('audit log append is immutable and retains only the configured newest entries', () => {
  const one = createDatasetAuditEntry(before, { ...structuredClone(before), revision: 5, rows: [{ ...before.rows[0], score: 11 }, before.rows[1]] }, { id: 'one' });
  const two = createDatasetAuditEntry(before, { ...structuredClone(before), revision: 5, rows: [{ ...before.rows[0], score: 12 }, before.rows[1]] }, { id: 'two' });
  const original = [one];
  const result = appendDatasetAuditEntry(original, two, { limit: 1 });
  assert.equal(original.length, 1);
  assert.deepEqual(result.map((entry) => entry.id), ['two']);
});

test('precomputed worksheet diffs restrict audit counts to changed rows and columns', () => {
  const after = structuredClone(before);
  after.rows[0].score = 12;
  after.rows[1].group = 'C';
  const entry = createDatasetAuditEntry(before, after, {
    rowDiff: { unknown: false, changedRowIds: ['r1'], changedColumnIds: ['v1'] },
    metadataDiff: { unknown: false, changedMetadataIds: [] },
  });
  assert.deepEqual(entry.changes.filter((change) => change.type === 'cell-changes'), [{
    type: 'cell-changes', count: 1, affectedRowCount: 1, affectedColumnCount: 1,
  }]);
  assert.equal(JSON.stringify(entry).includes('r1'), false);
});

test('variable renames do not create false cell edits when audit uses worksheet diffs', () => {
  const after = structuredClone(before);
  after.variables[0].name = 'score_total';
  after.rows = after.rows.map((row) => {
    const next = { ...row, score_total: row.score };
    delete next.score;
    return next;
  });
  const entry = createDatasetAuditEntry(before, after, {
    rowDiff: { unknown: false, changedRowIds: ['r1', 'r2'], changedColumnIds: ['v1'] },
    metadataDiff: { unknown: false, changedMetadataIds: ['v1'] },
  });
  assert.ok(entry.changes.some((change) => change.type === 'variable-metadata' && change.fields.includes('name')));
  assert.equal(entry.changes.filter((change) => change.type === 'cell-changes').length, 0);
});

test('explicit project replacement records descriptors without copying dataset rows', () => {
  const replacement = { ...structuredClone(before), name: 'Imported project' };
  const entry = createDatasetAuditEntry(before, replacement, { forceReplace: true, action: 'project-import' });
  assert.deepEqual(entry.changes, [{
    type: 'dataset-replaced',
    before: { id: 'dataset-1', name: 'Study', revision: 4, rowCount: 2, columnCount: 2 },
    after: { id: 'dataset-1', name: 'Imported project', revision: 4, rowCount: 2, columnCount: 2 },
  }]);
});


test('audit search filters actions and structural metadata without searching legacy cell values', () => {
  const log = [
    {
      action: 'edit',
      summary: { changedColumnNames: ['score_total'] },
      changes: [{ type: 'cell-changes', count: 3, affectedRowCount: 2, affectedColumnCount: 1 }],
    },
    {
      action: 'undo',
      changes: [{ type: 'cell', variableName: 'patient_name', before: 'SECRET_PERSON', after: 'OTHER_PERSON' }],
    },
  ];
  assert.deepEqual(filterDatasetAuditEntries(log, { action: 'edit' }), [log[0]]);
  assert.deepEqual(filterDatasetAuditEntries(log, { query: 'score_total' }), [log[0]]);
  assert.deepEqual(filterDatasetAuditEntries(log, { query: 'cell-changes' }), [log[0]]);
  assert.deepEqual(filterDatasetAuditEntries(log, { query: 'SECRET_PERSON' }), []);
  assert.deepEqual(filterDatasetAuditEntries(log, { action: 'all', query: 'patient_name' }), [log[1]]);
});

// Merged from test/dataset-audit.test.js (2026-12-15).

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

test('adding and removing rows or columns is not recorded as a new order', () => {
  const after = structuredClone(before);
  after.rows = [{ __rowId: 'r3', score: 1, group: 'C' }, after.rows[1]];
  after.variables = [after.variables[1]];
  assert.deepEqual(createDatasetAuditEntry(before, after).changes.map(({ type }) => type), ['row-removed', 'row-added', 'column-removed']);
});
