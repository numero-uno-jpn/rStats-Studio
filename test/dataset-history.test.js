import assert from 'node:assert/strict';
import test from 'node:test';
import { recordDatasetChange, redoDatasetChange, undoDatasetChange } from '../src/services/dataset-history.js';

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
