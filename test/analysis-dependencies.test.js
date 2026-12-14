import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createAnalysisDependencies, isAnalysisAffected, markAffectedNotebookBlocksStale, mergeRecalculationQueue,
} from '../src/services/analysis-dependencies.js';

const dataset = {
  id: 'dataset-1',
  variables: [{ id: 'score-id', name: 'score', type: 'number' }, { id: 'group-id', name: 'group', type: 'text' }],
};

test('known analyses receive narrow dependencies and unknown formulas fall back to dataset-wide', () => {
  const dependencies = createAnalysisDependencies({ section: 'descriptives', options: { analysisVariable: 'score-id' }, dataset });
  assert.equal(dependencies.datasetWide, false);
  assert.deepEqual(dependencies.columnIds, ['score-id']);
  assert.deepEqual(dependencies.metadataColumnIds, ['score-id']);
  const unknownFormula = createAnalysisDependencies({ section: 'regression', options: { regressionFormula: 'v1 ~ v2' }, dataset });
  assert.equal(unknownFormula.datasetWide, true);
});

test('unrelated column edits do not invalidate narrow analyses; dependent edits do', () => {
  const dependencies = createAnalysisDependencies({ section: 'descriptives', options: { analysisVariable: 'score-id' }, dataset });
  const change = {
    unknown: false, schemaChanged: false, columnOrderChanged: false,
    rowSetChanged: false, rowOrderChanged: false, changedColumnIds: ['group-id'], changedMetadataIds: [],
  };
  assert.equal(isAnalysisAffected(dependencies, change, 'dataset-1'), false);
  assert.equal(isAnalysisAffected(dependencies, { ...change, changedColumnIds: ['score-id'] }, 'dataset-1'), true);
  assert.equal(isAnalysisAffected(dependencies, { ...change, rowSetChanged: true }, 'dataset-1'), true);
});

test('row-order-sensitive analyses become stale while fixed results remain unchanged', () => {
  const dependencies = createAnalysisDependencies({ section: 'arima', options: { arimaValueVariable: 'score-id' }, dataset });
  const result = markAffectedNotebookBlocksStale([
    { id: 'live', dependencies, status: 'latest', fixed: false },
    { id: 'fixed', dependencies, status: 'latest', fixed: true },
  ], {
    unknown: false, rowOrderChanged: true, rowSetChanged: false, schemaChanged: false,
    columnOrderChanged: false, changedColumnIds: [], changedMetadataIds: [], revision: 8,
  }, 'dataset-1');
  assert.deepEqual(result.affectedIds, ['live']);
  assert.equal(result.blocks[0].status, 'stale');
  assert.equal(result.blocks[0].staleRevision, 8);
  assert.equal(result.blocks[1].status, 'latest');
  assert.deepEqual(mergeRecalculationQueue(['a', 'b'], ['b', 'c']), ['a', 'b', 'c']);
});
