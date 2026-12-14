import test from 'node:test';
import assert from 'node:assert/strict';
import {
  duplicateNotebookBlock,
  moveNotebookBlock,
  restoreAnalysisOptions,
  snapshotAnalysisOptions,
  replaceNotebookBlock,
  isNotebookExecutionCurrent,
  isNotebookBackgroundExecutionCurrent,
  createNotebookFailurePatch,
  normalizeNotebookBlocksOnLoad,
  removeNotebookBlock,
  updateNotebookBlock,
} from '../src/services/notebook.js';

const source = {
  id: 'a',
  title: 'Descriptives',
  label: 'Descriptives',
  comment: 'Original interpretation',
  options: { variables: ['x'], nested: { enabled: true } },
  result: { value: 42 },
  createdAt: '2026-01-01T00:00:00.000Z',
};

test('Notebook block title and comment are updated without changing engine results', () => {
  const updated = updateNotebookBlock([source], 'a', 'comment', 'Revised note');
  assert.equal(updated[0].comment, 'Revised note');
  assert.equal(updated[0].result, source.result);
  assert.equal(source.comment, 'Original interpretation');
});

test('Notebook block duplication creates an independent identity and options', () => {
  const result = duplicateNotebookBlock([source], 'a', {
    idFactory: () => 'b',
    createdAt: '2026-02-01T00:00:00.000Z',
    copySuffix: 'copy',
  });
  assert.equal(result.blocks.length, 2);
  assert.equal(result.block.id, 'b');
  assert.equal(result.block.title, 'Descriptives — copy');
  assert.notEqual(result.block.options, source.options);
  assert.notEqual(result.block.options.nested, source.options.nested);
  assert.equal(result.block.result, source.result);
  result.block.options.nested.enabled = false;
  assert.equal(source.options.nested.enabled, true);
});

test('Notebook blocks can be reordered without mutating the original order', () => {
  const blocks = [source, { ...source, id: 'b' }, { ...source, id: 'c' }];
  const moved = moveNotebookBlock(blocks, 'b', 1);
  assert.deepEqual(moved.map((block) => block.id), ['a', 'c', 'b']);
  assert.deepEqual(blocks.map((block) => block.id), ['a', 'b', 'c']);
  assert.equal(moveNotebookBlock(blocks, 'a', -1), blocks);
});

test('Notebook block deletion leaves other blocks intact', () => {
  const blocks = [source, { ...source, id: 'b' }];
  assert.deepEqual(removeNotebookBlock(blocks, 'a').map((block) => block.id), ['b']);
});

test('Notebook updates reject fields owned by the analysis engine', () => {
  assert.equal(updateNotebookBlock([source], 'a', 'result', null)[0], source);
});

test('analysis option snapshots preserve typed values and isolate mutable arrays', () => {
  const refs = {
    method: { value: 'welch' },
    confidence: { value: 0.9 },
    paired: { value: false },
    variables: { value: ['x', 'y'] },
  };
  const snapshot = snapshotAnalysisOptions(refs);
  refs.method.value = 'student';
  refs.variables.value.push('z');
  assert.deepEqual(snapshot, {
    method: 'welch',
    confidence: 0.9,
    paired: false,
    variables: ['x', 'y'],
  });
});

test('historical option restore updates known controls without changing unknown or absent controls', () => {
  const refs = {
    method: { value: 'student' },
    confidence: { value: 0.95 },
    variables: { value: ['old'] },
  };
  const restored = restoreAnalysisOptions(refs, {
    method: 'welch',
    variables: ['x', 'y'],
    unknownOption: 'ignored',
  });
  assert.equal(restored, 2);
  assert.equal(refs.method.value, 'welch');
  assert.deepEqual(refs.variables.value, ['x', 'y']);
  assert.equal(refs.confidence.value, 0.95);
});

test('restoring options rejects malformed snapshots and does not accept inherited keys', () => {
  const refs = { method: { value: 'student' } };
  assert.equal(restoreAnalysisOptions(refs, null), 0);
  assert.equal(restoreAnalysisOptions(refs, ['welch']), 0);
  assert.equal(restoreAnalysisOptions(refs, Object.assign(Object.create({ method: 'welch' }), { confidence: 0.9 })), 0);
  assert.equal(refs.method.value, 'student');
});

test('in-place Notebook result replacement preserves title, notes, identity, and order', () => {
  const blocks = [
    { id: 'first', title: 'Primary outcome', comment: 'Pre-specified note', result: { value: 1 }, revision: 1 },
    { id: 'second', title: 'Secondary outcome', comment: 'Keep this', result: { value: 2 }, revision: 1 },
  ];
  const updated = replaceNotebookBlock(blocks, 'first', {
    result: { value: 10 },
    options: { method: 'welch' },
    revision: 3,
    inputRevision: 3,
    resultRevision: 4,
    updatedAt: '2026-12-13T00:00:00.000Z',
    engineName: 'rStats.js',
    engineVersion: '1.44.0',
    studioVersion: '0.2.0',
    locale: 'ja',
    datasetId: 'dataset-1',
    dependencies: { datasetWide: false, columnIds: ['x-id'] },
    comparisonOf: 'source-record',
    comparison: { equivalent: false, differenceCount: 1, differences: [{ path: 'result.statistic', before: 2, after: 3 }] },
    status: 'error',
    statusBeforeRun: 'stale',
    errorMessage: 'A diagnostic failure',
    title: 'Must not overwrite title',
    comment: 'Must not overwrite comment',
    id: 'must-not-overwrite-id',
  });
  assert.deepEqual(updated.map((block) => block.id), ['first', 'second']);
  assert.equal(updated[0].title, 'Primary outcome');
  assert.equal(updated[0].comment, 'Pre-specified note');
  assert.deepEqual(updated[0].result, { value: 10 });
  assert.deepEqual(updated[0].options, { method: 'welch' });
  assert.equal(updated[0].revision, 3);
  assert.equal(updated[0].inputRevision, 3);
  assert.equal(updated[0].engineName, 'rStats.js');
  assert.equal(updated[0].engineVersion, '1.44.0');
  assert.equal(updated[0].studioVersion, '0.2.0');
  assert.equal(updated[0].locale, 'ja');
  assert.equal(updated[0].resultRevision, 4);
  assert.equal(updated[0].comparisonOf, 'source-record');
  assert.deepEqual(updated[0].comparison, { equivalent: false, differenceCount: 1, differences: [{ path: 'result.statistic', before: 2, after: 3 }] });
  assert.equal(updated[0].status, 'error');
  assert.equal(updated[0].statusBeforeRun, 'stale');
  assert.equal(updated[0].errorMessage, 'A diagnostic failure');
  assert.equal(updated[1], blocks[1]);
});

test('execution guard rejects superseded runs and changed dataset or analysis spec revisions', () => {
  const start = { executionId: 4, datasetRevision: 12, specRevision: 8 };
  assert.equal(isNotebookExecutionCurrent(start, { ...start }), true);
  assert.equal(isNotebookExecutionCurrent(start, { ...start, executionId: 5 }), false);
  assert.equal(isNotebookExecutionCurrent(start, { ...start, datasetRevision: 13 }), false);
  assert.equal(isNotebookExecutionCurrent(start, { ...start, specRevision: 9 }), false);
  assert.equal(isNotebookExecutionCurrent(null, { ...start }), false);
});


test('background execution guard rejects superseded, deleted and stale blocks', () => {
  const start = { executionId: 12, recordId: 'block-1' };
  assert.equal(isNotebookBackgroundExecutionCurrent(start, {
    executionId: 12, recordId: 'block-1', status: 'running',
  }), true);
  assert.equal(isNotebookBackgroundExecutionCurrent(start, {
    executionId: 13, recordId: 'block-1', status: 'running',
  }), false);
  assert.equal(isNotebookBackgroundExecutionCurrent(start, {
    executionId: 12, recordId: 'block-2', status: 'running',
  }), false);
  assert.equal(isNotebookBackgroundExecutionCurrent(start, {
    executionId: 12, recordId: 'block-1', status: 'stale',
  }), false);
});

test('reload recovery restores only an unchanged current-version result and stales interrupted or outdated runs', () => {
  const blocks = [
    {
      id: 'safe', status: 'running', statusBeforeRun: 'latest', datasetId: 'dataset-1',
      revision: 7, dependencies: { dependencyVersion: 2, datasetId: 'dataset-1', columnIds: ['x-id'], metadataColumnIds: ['x-id'], rowSetSensitive: true, rowOrderSensitive: false, schemaSensitive: false, datasetWide: false }, result: { value: 1 },
    },
    {
      id: 'changed', status: 'running', statusBeforeRun: 'latest', datasetId: 'dataset-1',
      revision: 6, dependencies: { dependencyVersion: 2, datasetId: 'dataset-1', columnIds: ['x-id'], metadataColumnIds: ['x-id'], rowSetSensitive: true, rowOrderSensitive: false, schemaSensitive: false, datasetWide: false }, result: { value: 2 },
    },
    {
      id: 'old-deps', status: 'latest', datasetId: 'dataset-1',
      revision: 7, dependencies: { dependencyVersion: 1 }, result: { value: 3 },
    },
    {
      id: 'malformed-deps', status: 'latest', datasetId: 'dataset-1',
      revision: 7, dependencies: {
        dependencyVersion: 2, datasetId: 'dataset-1', columnIds: [], metadataColumnIds: [],
        rowSetSensitive: true, rowOrderSensitive: false, schemaSensitive: false, datasetWide: false,
      },
    },
    {
      id: 'fixed', status: 'latest', fixed: true, datasetId: 'dataset-1',
      revision: 7, dependencies: { dependencyVersion: 1 }, result: { value: 4 },
    },
    {
      id: 'other-dataset', status: 'running', statusBeforeRun: 'latest', datasetId: 'dataset-2',
      revision: 7, dependencies: { dependencyVersion: 2, datasetId: 'dataset-2', columnIds: ['x-id'], metadataColumnIds: ['x-id'], rowSetSensitive: true, rowOrderSensitive: false, schemaSensitive: false, datasetWide: false }, result: { value: 5 },
    },
  ];
  const recovered = normalizeNotebookBlocksOnLoad(blocks, { datasetId: 'dataset-1', revision: 7 });
  assert.equal(recovered[0].status, 'latest');
  assert.equal(recovered[0].statusBeforeRun, null);
  assert.deepEqual(recovered[0].result, { value: 1 });
  assert.equal(recovered[1].status, 'stale');
  assert.equal(recovered[1].staleRevision, 7);
  assert.equal(recovered[2].status, 'stale');
  assert.equal(recovered[3].status, 'stale');
  assert.equal(recovered[4], blocks[4]);
  assert.equal(recovered[5].status, 'stale');
  assert.equal(recovered[5].staleRevision, null);
});


test('analysis failures settle as error unless their inputs changed during execution', () => {
  assert.deepEqual(createNotebookFailurePatch('Invalid model option'), {
    status: 'error',
    statusBeforeRun: null,
    staleRevision: null,
    errorMessage: 'Invalid model option',
  });
  assert.deepEqual(createNotebookFailurePatch('discard this error', {
    inputsChanged: true,
    currentRevision: 11,
  }), {
    status: 'stale',
    statusBeforeRun: null,
    staleRevision: 11,
    errorMessage: null,
  });
});
