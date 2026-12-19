import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DATA_HISTORY_LIMIT,
  recordDatasetChange,
  redoDatasetChange,
  undoDatasetChange,
} from '../src/services/dataset-history.js';

test('undo and redo restore immutable dataset snapshots in order', () => {
  const a = { id: 'd1', rows: [{ __rowId: 'r1', x: 1 }] };
  const b = { id: 'd1', rows: [{ __rowId: 'r1', x: 2 }] };
  const c = { id: 'd1', rows: [{ __rowId: 'r1', x: 3 }] };
  let history = recordDatasetChange({ undo: [], redo: [] }, a, b);
  history = recordDatasetChange(history, b, c);
  const undo1 = undoDatasetChange(history);
  assert.equal(undo1.dataset, b);
  const undo2 = undoDatasetChange(undo1.history);
  assert.equal(undo2.dataset, a);
  const redo1 = redoDatasetChange(undo2.history);
  assert.equal(redo1.dataset, b);
  const redo2 = redoDatasetChange(redo1.history);
  assert.equal(redo2.dataset, c);
});

test('recording a new edit clears the redo branch', () => {
  const a = { revision: 0 };
  const b = { revision: 1 };
  const c = { revision: 2 };
  const first = recordDatasetChange({}, a, b);
  const undone = undoDatasetChange(first);
  const branched = recordDatasetChange(undone.history, a, c);
  assert.equal(branched.redo.length, 0);
  assert.equal(branched.undo.length, 1);
});

test('history is bounded and keeps the newest snapshots', () => {
  let history = { undo: [], redo: [] };
  for (let i = 0; i < DATA_HISTORY_LIMIT + 5; i += 1) {
    history = recordDatasetChange(history, { revision: i }, { revision: i + 1 });
  }
  assert.equal(history.undo.length, DATA_HISTORY_LIMIT);
  assert.equal(history.undo[0].before.revision, 5);
  assert.equal(history.undo.at(-1).after.revision, DATA_HISTORY_LIMIT + 5);
});

test('undo and redo on empty stacks are safe no-ops', () => {
  const history = { undo: [], redo: [] };
  assert.equal(undoDatasetChange(history).dataset, null);
  assert.equal(redoDatasetChange(history).dataset, null);
});


test('rapid worksheet changes coalesce into one undo transaction', () => {
  const a = { revision: 0 };
  const b = { revision: 1 };
  const c = { revision: 2 };
  let history = recordDatasetChange({}, a, b, { group: 'worksheet', now: 1000 });
  history = recordDatasetChange(history, b, c, { group: 'worksheet', now: 1200 });
  assert.equal(history.undo.length, 1);
  assert.equal(history.undo[0].before, a);
  assert.equal(history.undo[0].after, c);
});

test('separate worksheet edits outside the coalescing window remain distinct', () => {
  let history = recordDatasetChange({}, { revision: 0 }, { revision: 1 }, { group: 'worksheet', now: 1000 });
  history = recordDatasetChange(history, { revision: 1 }, { revision: 2 }, { group: 'worksheet', now: 1500 });
  assert.equal(history.undo.length, 2);
});


test('coalesced transaction summaries union changed identifiers', () => {
  let history = recordDatasetChange({}, { revision: 0 }, { revision: 1 }, {
    group: 'worksheet', now: 1000,
    summary: { changedRowIds: ['r1'], changedColumnIds: ['x'], changedRows: 1, changedColumns: 1 },
  });
  history = recordDatasetChange(history, { revision: 1 }, { revision: 2 }, {
    group: 'worksheet', now: 1100,
    summary: { changedRowIds: ['r1', 'r2'], changedColumnIds: ['y'], changedRows: 2, changedColumns: 1 },
  });
  assert.deepEqual(history.undo[0].summary.changedRowIds, ['r1', 'r2']);
  assert.deepEqual(history.undo[0].summary.changedColumnIds, ['x', 'y']);
  assert.equal(history.undo[0].summary.changedRows, 2);
  assert.equal(history.undo[0].summary.changedColumns, 2);
});


test('coalesced transaction summaries retain unique changed variable names', () => {
  let history = recordDatasetChange({}, { revision: 0 }, { revision: 1 }, {
    group: 'worksheet', now: 1000,
    summary: { changedColumnNames: ['Outcome'] },
  });
  history = recordDatasetChange(history, { revision: 1 }, { revision: 2 }, {
    group: 'worksheet', now: 1100,
    summary: { changedColumnNames: ['Group', 'Outcome'] },
  });
  assert.deepEqual(history.undo[0].summary.changedColumnNames, ['Outcome', 'Group']);
});

// Merged from test/dataset-history.test.js (2026-12-15).

const dataset = (revision) => ({ id: 'dataset-1', revision, rows: [], variables: [] });

test('undo and redo restore exact before/after dataset snapshots', () => {
  const before = dataset(1), after = dataset(2);
  const history = recordDatasetChange({ undo: [], redo: [] }, before, after, { now: 1000 });
  const undone = undoDatasetChange(history);
  assert.equal(undone.dataset, before);
  const redone = redoDatasetChange(undone.history);
  assert.equal(redone.dataset, after);
  assert.equal(redone.history.redo.length, 0);
});

test('grouped edits merge and a new edit clears redo', () => {
  const first = dataset(1), middle = dataset(2), last = dataset(3);
  let history = recordDatasetChange({ undo: [], redo: [] }, first, middle, {
    now: 1000, group: 'paste', summary: { changedRowIds: ['r1'], changedColumnIds: ['c1'] },
  });
  history = recordDatasetChange(history, middle, last, {
    now: 1200, group: 'paste', summary: { changedRowIds: ['r2'], changedColumnIds: ['c2'] },
  });
  assert.equal(history.undo.length, 1);
  assert.equal(history.undo[0].before, first);
  assert.equal(history.undo[0].after, last);
  assert.deepEqual(history.undo[0].summary.changedRowIds, ['r1', 'r2']);
  assert.deepEqual(history.undo[0].summary.changedColumnIds, ['c1', 'c2']);
  const undone = undoDatasetChange(history);
  const newEdit = recordDatasetChange(undone.history, first, dataset(4), { now: 2000 });
  assert.equal(newEdit.redo.length, 0);
});

test('history retention is bounded', () => {
  let history = { undo: [], redo: [] };
  for (let revision = 1; revision <= 5; revision += 1) {
    history = recordDatasetChange(history, dataset(revision - 1), dataset(revision), { now: revision, limit: 2 });
  }
  assert.equal(history.undo.length, 2);
  assert.equal(history.undo[0].before.revision, 3);
});
