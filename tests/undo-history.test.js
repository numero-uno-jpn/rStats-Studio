import test from 'node:test';
import assert from 'node:assert/strict';
import { latestUndoId, recordUndo, redo, registerUndoDomain, resetUndoDomain, undo, undoIfLatest, updateLatestUndo, useUndoHistory } from '../src/composables/useUndoHistory.js';

const log = [];
let aRedoCleared = 0;
registerUndoDomain('a', { undo: (entry) => { log.push('undo ' + entry.label); }, redo: (entry) => { log.push('redo ' + entry.label); }, clearRedo: () => { aRedoCleared++; } });
registerUndoDomain('b', { undo: (entry) => (entry.gone ? false : log.push('undo ' + entry.label) && true), redo: (entry) => { log.push('redo ' + entry.label); } });
const { state, canUndo, canRedo, undoLabel } = useUndoHistory();

test('one timeline across domains, newest first', () => {
  recordUndo({ domain: 'a', label: 'a1' });
  recordUndo({ domain: 'b', label: 'b1' });
  assert.equal(undoLabel.value, 'b1');
  undo(); undo();
  assert.deepEqual(log.splice(0), ['undo b1', 'undo a1']);
  assert.equal(canUndo.value, false);
  redo();
  assert.deepEqual(log.splice(0), ['redo a1']);
  assert.equal(canRedo.value, true);
  recordUndo({ domain: 'a', label: 'a2' });
  assert.equal(canRedo.value, false, 'a new operation clears redo');
  assert.ok(aRedoCleared > 0, 'and tells the domains to drop their redo state');
});

test('entries a domain can no longer revert are skipped', () => {
  recordUndo({ domain: 'a', label: 'keep' });
  recordUndo({ domain: 'b', label: 'stale', gone: true });
  undo();
  assert.deepEqual(log.splice(0), ['undo keep']);
});

test('typing merges into the latest step; toast Undo only reverts its own entry', () => {
  recordUndo({ domain: 'a', label: 'title', after: 'A' });
  assert.equal(updateLatestUndo((entry) => entry.label === 'title', { after: 'AB' }), true);
  assert.equal(state.undo[state.undo.length - 1].after, 'AB');
  const id = latestUndoId();
  recordUndo({ domain: 'a', label: 'later' });
  assert.equal(undoIfLatest(id), false);
  assert.equal(undoIfLatest(latestUndoId()), true);
  log.splice(0);
  // One that cannot be reverted any more: the step before it stays.
  const steps = state.undo.length;
  recordUndo({ domain: 'b', label: 'stale', gone: true });
  assert.equal(undoIfLatest(latestUndoId()), false);
  assert.deepEqual([log.splice(0), state.undo.length], [[], steps]);
});

test('a domain can be reset and seeded (project load)', () => {
  resetUndoDomain('a', { undo: [{ label: 's1' }, { label: 's2' }], redo: [{ label: 'r1' }] });
  assert.ok(state.undo.filter((entry) => entry.domain === 'a').every((entry) => entry.label.startsWith('s')));
  assert.deepEqual(state.redo.filter((entry) => entry.domain === 'a').map((entry) => entry.label), ['r1']);
  resetUndoDomain('a');
  assert.equal(state.undo.filter((entry) => entry.domain === 'a').length, 0);
});

test('edits of the grid with something else between them are undone one by one', async () => {
  const { notebookApp } = await import('./helpers/notebook-app.js');
  const app = notebookApp();
  const first = app.dataset.value.variables[0].name;
  const value = () => app.dataset.value.rows[0][first];
  const before = value();
  const type = (text) => app.editing.commitDatasetChange({ ...app.dataset.value, rows: app.dataset.value.rows.map((row, i) => (i ? row : { ...row, [first]: text })) }, { historyGroup: 'worksheet' });
  type('one');
  registerUndoDomain('between', { undo: () => {}, redo: () => {} });
  recordUndo({ domain: 'between', label: 'title' });
  type('two');
  type('three'); // at once after the one before: the same step
  undo();
  assert.equal(value(), 'one');
  undo();
  assert.equal(value(), 'one');
  undo();
  assert.equal(value(), before);
});
