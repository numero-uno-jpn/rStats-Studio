import assert from 'node:assert/strict';
import { moveItem } from '../src/services/sortable.js';
import test from 'node:test';
import {
  createNotebookFailurePatch, duplicateNotebookBlock, isNotebookBackgroundExecutionCurrent,
  isNotebookExecutionCurrent, normalizeNotebookBlocksOnLoad,
  removeNotebookBlock, replaceNotebookBlock, restoreAnalysisOptions, snapshotAnalysisOptions,
  updateNotebookBlock,
} from '../src/services/notebook.js';

const dependencies = {
  dependencyVersion: 2, datasetId: 'dataset-1', datasetWide: false,
  columnIds: ['score-id'], metadataColumnIds: ['score-id'],
  rowSetSensitive: true, rowOrderSensitive: false, schemaSensitive: false,
};

test('Notebook blocks support safe edits, deep-copy duplication, reorder and removal', () => {
  const source = { id: 'a', title: 'Primary', comment: 'Note', options: { nested: { value: 1 } }, result: { summary: 'ok' } };
  const edited = updateNotebookBlock([source, { id: 'b' }], 'a', 'title', 'Updated');
  assert.equal(edited[0].title, 'Updated');
  assert.equal(updateNotebookBlock(edited, 'a', 'result', null)[0].result, source.result);
  const duplicate = duplicateNotebookBlock(edited, 'a', {
    idFactory: () => 'copy-a', createdAt: '2026-12-15T00:00:00.000Z', copySuffix: 'copy',
  });
  assert.deepEqual(duplicate.blocks.map((block) => block.id), ['a', 'copy-a', 'b']);
  assert.equal(duplicate.block.title, 'Updated — copy');
  assert.notEqual(duplicate.block.options, edited[0].options);
  assert.notEqual(duplicate.block.options.nested, edited[0].options.nested);
  const moved = moveItem(duplicate.blocks, 2, 1);
  assert.deepEqual(moved.map((block) => block.id), ['a', 'b', 'copy-a']);
  assert.deepEqual(removeNotebookBlock(moved, 'b').map((block) => block.id), ['a', 'copy-a']);
});

test('analysis options snapshot and restore deeply clone values and ignore unknown controls', () => {
  const refs = { groups: { value: ['A', 'B'] }, advanced: { value: { nested: { level: 0.95 } } } };
  const snapshot = snapshotAnalysisOptions(refs);
  refs.groups.value.push('C');
  assert.deepEqual(snapshot.groups, ['A', 'B']);
  const restored = { groups: { value: [] }, advanced: { value: {} } };
  assert.equal(restoreAnalysisOptions(restored, { ...snapshot, unknown: 1 }), 2);
  assert.deepEqual(restored.groups.value, ['A', 'B']);
  restored.advanced.value.nested.level = 0.9;
  assert.equal(snapshot.advanced.nested.level, 0.95);
  assert.equal(restoreAnalysisOptions(restored, []), 0);
});

test('execution guards reject stale foreground and background results', () => {
  const start = { executionId: 3, datasetRevision: 8, specRevision: 4 };
  assert.equal(isNotebookExecutionCurrent(start, { ...start }), true);
  assert.equal(isNotebookExecutionCurrent(start, { ...start, datasetRevision: 9 }), false);
  assert.equal(isNotebookExecutionCurrent(start, { ...start, specRevision: 5 }), false);
  assert.equal(isNotebookBackgroundExecutionCurrent(
    { executionId: 2, recordId: 'a' }, { executionId: 2, recordId: 'a', status: 'running' },
  ), true);
  assert.equal(isNotebookBackgroundExecutionCurrent(
    { executionId: 2, recordId: 'a' }, { executionId: 2, recordId: 'b', status: 'running' },
  ), false);
});

test('reload restores same-revision interrupted work and marks unsafe blocks stale', () => {
  const blocks = normalizeNotebookBlocksOnLoad([
    { id: 'recover', datasetId: 'dataset-1', revision: 7, status: 'running', statusBeforeRun: 'latest', dependencies },
    { id: 'changed', datasetId: 'dataset-1', revision: 6, status: 'running', statusBeforeRun: 'stale', dependencies },
    { id: 'wrong-dataset', datasetId: 'dataset-old', revision: 7, status: 'running', statusBeforeRun: 'latest', dependencies },
    { id: 'unknown-deps', datasetId: 'dataset-1', revision: 7, status: 'latest', dependencies: null },
    { id: 'fixed', datasetId: 'dataset-1', revision: 5, status: 'latest', fixed: true, dependencies: null },
  ], { datasetId: 'dataset-1', revision: 7 });
  assert.equal(blocks.find((block) => block.id === 'recover').status, 'latest');
  assert.equal(blocks.find((block) => block.id === 'recover').statusBeforeRun, null);
  assert.equal(blocks.find((block) => block.id === 'changed').status, 'stale');
  assert.equal(blocks.find((block) => block.id === 'wrong-dataset').status, 'stale');
  assert.equal(blocks.find((block) => block.id === 'unknown-deps').status, 'stale');
  assert.equal(blocks.find((block) => block.id === 'fixed').status, 'latest');
});

test('patch allowlist and failure states preserve the previous result', () => {
  const original = { id: 'a', title: 'Saved', result: { summary: 'previous' }, status: 'running' };
  const patched = replaceNotebookBlock([original], 'a', { status: 'error', title: 'not allowed', errorMessage: 'failed' })[0];
  assert.equal(patched.title, 'Saved');
  assert.equal(patched.result.summary, 'previous');
  assert.deepEqual(createNotebookFailurePatch('engine failed'), {
    status: 'error', statusBeforeRun: null, staleRevision: null, errorMessage: 'engine failed', errorDetail: null,
  });
  assert.deepEqual(createNotebookFailurePatch('obsolete', { inputsChanged: true, currentRevision: 9 }), {
    status: 'stale', statusBeforeRun: null, staleRevision: 9, errorMessage: null, errorDetail: null,
  });
});

test('a save from before the two-group choice existed opens as the Wilcoxon test it was run with', () => {
  const refs = { nonparametricTwoGroupTest: { value: 'brunner-munzel' }, nonparametricAlternative: { value: 'two.sided' } };
  restoreAnalysisOptions(refs, { nonparametricAlternative: 'less' });
  assert.equal(refs.nonparametricTwoGroupTest.value, 'wilcoxon');
  restoreAnalysisOptions(refs, { nonparametricAlternative: 'less', nonparametricTwoGroupTest: 'brunner-munzel' });
  assert.equal(refs.nonparametricTwoGroupTest.value, 'brunner-munzel');
});
