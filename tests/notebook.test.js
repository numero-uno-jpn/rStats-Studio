import test from 'node:test';
import assert from 'node:assert/strict';
import {
  duplicateNotebookBlock,
  moveNotebookBlock,
  restoreAnalysisOptions,
  snapshotAnalysisOptions,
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
