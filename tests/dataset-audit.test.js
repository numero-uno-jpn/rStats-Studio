import test from 'node:test';
import assert from 'node:assert/strict';
import { appendDatasetAuditEntry, createDatasetAuditEntry } from '../src/services/dataset-audit.js';

const before = {
  id: 'dataset-1', name: 'Study', revision: 4,
  variables: [{ id: 'v1', name: 'score', type: 'number' }, { id: 'v2', name: 'group', type: 'string' }],
  rows: [{ __rowId: 'r1', score: 10, group: 'A' }, { __rowId: 'r2', score: 20, group: 'B' }],
};

test('audit entry captures exact before and after values for edited cells', () => {
  const after = structuredClone(before);
  after.revision = 5;
  after.rows[0].score = 12;
  const entry = createDatasetAuditEntry(before, after, { timestamp: 100, id: 'audit-1' });
  const cell = entry.changes.find((change) => change.type === 'cell');
  assert.deepEqual(cell, {
    type: 'cell', rowId: 'r1', variableId: 'v1', variableName: 'score', before: 10, after: 12,
  });
  assert.equal(entry.fromRevision, 4);
  assert.equal(entry.toRevision, 5);
  assert.equal(entry.totalChanges, 1);
});

test('audit entry records inserted/deleted rows, columns, and variable metadata', () => {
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
  assert.ok(entry.changes.some((change) => change.type === 'column-added' && change.values[1].value === 'South'));
});

test('audit entry captures row and column order changes', () => {
  const after = {
    ...structuredClone(before),
    rows: before.rows.slice().reverse(),
    variables: before.variables.slice().reverse(),
  };
  const entry = createDatasetAuditEntry(before, after);
  assert.ok(entry.changes.some((change) => change.type === 'row-order'));
  assert.ok(entry.changes.some((change) => change.type === 'column-order'));
});

test('dataset replacement is recorded as metadata only, without copying full data', () => {
  const replacement = { ...structuredClone(before), id: 'dataset-2', name: 'Replacement' };
  const entry = createDatasetAuditEntry(before, replacement);
  assert.equal(entry.changes.length, 1);
  assert.equal(entry.changes[0].type, 'dataset-replaced');
  assert.equal(entry.changes[0].before.rowCount, 2);
  assert.equal(entry.changes[0].after.id, 'dataset-2');
});

test('large changes are capped and explicitly marked as truncated', () => {
  const after = structuredClone(before);
  after.rows[0].score = 11;
  after.rows[1].score = 21;
  const entry = createDatasetAuditEntry(before, after, { maxChanges: 1 });
  assert.equal(entry.totalChanges, 2);
  assert.equal(entry.changes.length, 1);
  assert.equal(entry.truncated, true);
});

test('audit log append is immutable and retains only the configured newest entries', () => {
  const one = createDatasetAuditEntry(before, { ...structuredClone(before), revision: 5, rows: [{ ...before.rows[0], score: 11 }, before.rows[1]] }, { id: 'one' });
  const two = createDatasetAuditEntry(before, { ...structuredClone(before), revision: 5, rows: [{ ...before.rows[0], score: 12 }, before.rows[1]] }, { id: 'two' });
  const original = [one];
  const result = appendDatasetAuditEntry(original, two, { limit: 1 });
  assert.equal(original.length, 1);
  assert.deepEqual(result.map((entry) => entry.id), ['two']);
});


test('precomputed worksheet diffs restrict detailed audit work to changed rows and columns', () => {
  const after = structuredClone(before);
  after.rows[0].score = 12;
  after.rows[1].group = 'C';
  const entry = createDatasetAuditEntry(before, after, {
    rowDiff: { unknown: false, changedRowIds: ['r1'], changedColumnIds: ['v1'] },
    metadataDiff: { unknown: false, changedMetadataIds: [] },
  });
  assert.deepEqual(entry.changes.filter((change) => change.type === 'cell'), [{
    type: 'cell', rowId: 'r1', variableId: 'v1', variableName: 'score', before: 10, after: 12,
  }]);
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
  assert.ok(entry.changes.some((change) => change.type === 'variable-metadata' && change.field === 'name'));
  assert.equal(entry.changes.filter((change) => change.type === 'cell').length, 0);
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
