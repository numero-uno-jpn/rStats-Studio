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
