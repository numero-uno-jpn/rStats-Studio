import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAnalysisDependencies,
  diffVariableMetadata,
  diffWorksheetRows,
  isAnalysisAffected,
  isValidAnalysisDependencies,
  markAffectedNotebookBlocksStale,
  mergeRecalculationQueue,
} from '../src/services/analysis-dependencies.js';

const dataset = {
  id: 'dataset-1',
  variables: [
    { id: 'x-id', name: 'x', type: 'number', role: 'continuous' },
    { id: 'group-id', name: 'group', type: 'factor', role: 'nominal', levels: ['A', 'B'] },
    { id: 'z-id', name: 'z', type: 'number', role: 'continuous' },
  ],
};

test('known descriptive and t-test analyses capture stable column IDs', () => {
  const descriptive = createAnalysisDependencies({
    section: 'descriptives', options: { analysisVariable: 'x-id' }, dataset,
  });
  assert.deepEqual(descriptive.columnIds, ['x-id']);
  assert.deepEqual(descriptive.metadataColumnIds, ['x-id']);
  assert.equal(descriptive.datasetWide, false);
  const ttest = createAnalysisDependencies({
    section: 'ttests',
    options: { outcomeVariable: 'x-id', groupVariable: 'group-id', ttestMode: 'independent' },
    dataset,
  });
  assert.deepEqual(ttest.columnIds, ['group-id', 'x-id']);
});

test('additional explicitly mapped analysis families capture all selected input columns', () => {
  const frequency = createAnalysisDependencies({
    section: 'frequencies', options: { frequencyVariable: 'group-id' }, dataset,
  });
  assert.deepEqual(frequency.columnIds, ['group-id']);
  const metaRegression = createAnalysisDependencies({
    section: 'meta-regression',
    options: { metaEffectVariable: 'x-id', metaSeVariable: 'z-id', metaModeratorVariable: 'group-id', metaStudyVariable: '' },
    dataset,
  });
  assert.deepEqual(metaRegression.columnIds, ['group-id', 'x-id', 'z-id']);
  assert.equal(metaRegression.datasetWide, false);
  const spectrum = createAnalysisDependencies({
    section: 'spectral-analysis', options: { spectrumSeriesVariables: ['x-id', 'z-id'] }, dataset,
  });
  assert.deepEqual(spectrum.columnIds, ['x-id', 'z-id']);
  const timeSeries = createAnalysisDependencies({
    section: 'arima', options: { arimaValueVariable: 'x-id', arimaOrderVariable: 'z-id' }, dataset,
  });
  assert.equal(timeSeries.rowOrderSensitive, true);
  assert.deepEqual(timeSeries.columnIds, ['x-id', 'z-id']);
  const unorderedTimeSeries = createAnalysisDependencies({
    section: 'arima', options: { arimaValueVariable: 'x-id', arimaOrderVariable: '' }, dataset,
  });
  assert.equal(unorderedTimeSeries.datasetWide, false);
  assert.deepEqual(unorderedTimeSeries.columnIds, ['x-id']);
});

test('every explicitly supported section resolves a complete dependency set', () => {
  const cases = [
    ['descriptives', { analysisVariable: 'x-id' }],
    ['frequencies', { frequencyVariable: 'group-id' }],
    ['ttests', { outcomeVariable: 'x-id', groupVariable: 'group-id', ttestMode: 'independent' }],
    ['anova', { outcomeVariable: 'x-id', groupVariable: 'group-id' }],
    ['nonparametric', { outcomeVariable: 'x-id', groupVariable: 'group-id' }],
    ['correlation', { outcomeVariable: 'x-id', predictorVariable: 'z-id' }],
    ['regression', { outcomeVariable: 'x-id', predictorVariable: 'z-id' }],
    ['multivariate', { multivariateMethod: 'pca', multivariateVariables: ['x-id', 'z-id'], multivariateLabelVariable: 'group-id' }],
    ['meta', { metaEffectVariable: 'x-id', metaSeVariable: 'z-id' }],
    ['meta-regression', { metaEffectVariable: 'x-id', metaSeVariable: 'z-id', metaModeratorVariable: 'group-id' }],
    ['meta-subgroup', { metaEffectVariable: 'x-id', metaSeVariable: 'z-id', metaSubgroupVariable: 'group-id' }],
    ['publication-bias', { metaEffectVariable: 'x-id', metaSeVariable: 'z-id' }],
    ['meta-influence', { metaEffectVariable: 'x-id', metaSeVariable: 'z-id' }],
    ['meta-cumulative', { metaEffectVariable: 'x-id', metaSeVariable: 'z-id' }],
    ['network-meta', { metaEffectVariable: 'x-id', metaSeVariable: 'z-id', networkTreatment1Variable: 'group-id', networkTreatment2Variable: 'x-id' }],
    ['survival', { survivalTimeVariable: 'x-id', survivalStatusVariable: 'z-id' }],
    ['stationarity', { stationValueVariable: 'x-id' }],
    ['decomposition', { decompValueVariable: 'x-id' }],
    ['spectral-analysis', { spectrumSeriesVariables: ['x-id', 'z-id'] }],
    ['arima', { arimaValueVariable: 'x-id' }],
    ['ets', { etsValueVariable: 'x-id' }],
    ['tscv', { tscvValueVariable: 'x-id' }],
    ['forecast-comparison', { forecastCompareValueVariable: 'x-id', forecastCompareXregVariables: ['z-id'] }],
  ];
  for (const [section, options] of cases) {
    const dependencies = createAnalysisDependencies({ section, options, dataset });
    assert.equal(dependencies.datasetWide, false, section);
    assert.ok(dependencies.columnIds.length > 0, section);
  }
});

test('dependency inference fails closed when the dataset has no stable identity', () => {
  const dependencies = createAnalysisDependencies({
    section: 'descriptives', options: { analysisVariable: 'x-id' }, dataset: { ...dataset, id: null },
  });
  assert.equal(dependencies.datasetWide, true);
});

test('group, network, and forecast analyses capture their explicit data columns', () => {
  const anova = createAnalysisDependencies({
    section: 'anova', options: { outcomeVariable: 'x-id', groupVariable: 'group-id' }, dataset,
  });
  assert.deepEqual(anova.columnIds, ['group-id', 'x-id']);
  const network = createAnalysisDependencies({
    section: 'network-meta',
    options: {
      metaEffectVariable: 'x-id', metaSeVariable: 'z-id',
      networkTreatment1Variable: 'group-id', networkTreatment2Variable: 'x-id',
      metaStudyVariable: '',
    },
    dataset,
  });
  assert.deepEqual(network.columnIds, ['group-id', 'x-id', 'z-id']);
  const forecast = createAnalysisDependencies({
    section: 'forecast-comparison',
    options: {
      forecastCompareValueVariable: 'x-id', forecastCompareOrderVariable: '',
      forecastCompareModels: ['naive', 'arima'], forecastCompareXregVariables: ['z-id'],
    },
    dataset,
  });
  assert.deepEqual(forecast.columnIds, ['x-id', 'z-id']);
  assert.equal(forecast.rowOrderSensitive, true);
});

test('known analysis with a missing required input fails closed', () => {
  const incomplete = createAnalysisDependencies({
    section: 'meta-regression',
    options: { metaEffectVariable: 'x-id', metaSeVariable: '', metaModeratorVariable: 'group-id' },
    dataset,
  });
  assert.equal(incomplete.datasetWide, true);
});

test('unknown or incomplete analysis dependencies fall back to the whole dataset', () => {
  for (const dependencies of [
    createAnalysisDependencies({ section: 'glm', options: {}, dataset }),
    createAnalysisDependencies({ section: 'descriptives', options: { analysisVariable: 'missing' }, dataset }),
  ]) {
    assert.equal(dependencies.datasetWide, true);
    assert.equal(dependencies.rowSetSensitive, true);
    assert.equal(isAnalysisAffected(dependencies, { changedColumnIds: [] }), true);
  }
});

test('worksheet diff detects cell edits by stable row and column IDs', () => {
  const before = [{ __rowId: 'r1', x: 1, group: 'A' }, { __rowId: 'r2', x: 2, group: 'B' }];
  const after = [{ __rowId: 'r1', x: 10, group: 'A' }, { __rowId: 'r2', x: 2, group: 'B' }];
  assert.deepEqual(diffWorksheetRows(before, after, dataset.variables), {
    unknown: false, rowSetChanged: false, rowOrderChanged: false,
    changedRowIds: ['r1'], changedColumnIds: ['x-id'],
  });
});

test('worksheet diff distinguishes row-set and row-order changes', () => {
  const before = [{ __rowId: 'r1', x: 1 }, { __rowId: 'r2', x: 2 }];
  const deleted = [{ __rowId: 'r2', x: 2 }];
  const reordered = [{ __rowId: 'r2', x: 2 }, { __rowId: 'r1', x: 1 }];
  const deletedDiff = diffWorksheetRows(before, deleted, dataset.variables);
  assert.equal(deletedDiff.rowSetChanged, true);
  assert.deepEqual(deletedDiff.changedRowIds, ['r1']);
  assert.equal(diffWorksheetRows(before, reordered, dataset.variables).rowOrderChanged, true);
});

test('worksheet diff fails closed when row IDs are absent or duplicated', () => {
  const result = diffWorksheetRows([{ x: 1 }], [{ x: 2 }], dataset.variables);
  assert.equal(result.unknown, true);
  assert.equal(result.rowSetChanged, true);
});

test('metadata diff identifies levels, names, type, and schema changes', () => {
  const changed = diffVariableMetadata(dataset.variables, [
    { ...dataset.variables[0], name: 'outcome' },
    { ...dataset.variables[1], levels: ['A', 'B', 'C'] },
    dataset.variables[2],
    { id: 'new-id', name: 'new', type: 'text', role: 'nominal' },
  ]);
  assert.equal(changed.schemaChanged, true);
  assert.equal(changed.columnOrderChanged, false);
  assert.deepEqual(changed.changedMetadataIds, ['group-id', 'new-id', 'x-id']);
  assert.deepEqual(changed.changedColumnIds, ['new-id', 'x-id']);
});

test('metadata diff identifies column order changes without treating them as schema changes', () => {
  const reordered = diffVariableMetadata(dataset.variables, [...dataset.variables].reverse());
  assert.equal(reordered.schemaChanged, false);
  assert.equal(reordered.columnOrderChanged, true);
});

test('dependency intersection prevents unrelated cell edits from invalidating analyses', () => {
  const deps = createAnalysisDependencies({
    section: 'descriptives', options: { analysisVariable: 'x-id' }, dataset,
  });
  assert.equal(isAnalysisAffected(deps, { changedColumnIds: ['z-id'] }, dataset.id), false);
  assert.equal(isAnalysisAffected(deps, { changedColumnIds: ['x-id'] }, dataset.id), true);
  assert.equal(isAnalysisAffected(deps, { changedMetadataIds: ['x-id'] }, dataset.id), true);
  assert.equal(isAnalysisAffected(deps, { changedColumnIds: [] }, 'other-dataset'), true);
});

test('row and schema sensitivities are evaluated explicitly', () => {
  const deps = createAnalysisDependencies({
    section: 'descriptives', options: { analysisVariable: 'x-id' }, dataset,
    rowSetSensitive: false, rowOrderSensitive: false, schemaSensitive: true,
  });
  assert.equal(isAnalysisAffected(deps, { rowSetChanged: true }), false);
  assert.equal(isAnalysisAffected(deps, { rowOrderChanged: true }), false);
  assert.equal(isAnalysisAffected(deps, { schemaChanged: true }), true);
});

test('affected blocks become stale without replacing their last successful result', () => {
  const deps = createAnalysisDependencies({
    section: 'descriptives', options: { analysisVariable: 'x-id' }, dataset,
  });
  const blocks = [
    { id: 'a', dependencies: deps, result: { value: 1 }, status: 'error', errorMessage: 'old failure' },
    { id: 'b', dependencies: createAnalysisDependencies({ section: 'descriptives', options: { analysisVariable: 'z-id' }, dataset }), result: { value: 2 } },
    { id: 'legacy', result: { value: 3 } },
  ];
  const result = markAffectedNotebookBlocksStale(blocks, {
    changedColumnIds: ['x-id'], revision: 5,
  }, dataset.id);
  assert.equal(result.affectedCount, 2);
  assert.deepEqual(result.affectedIds, ['a', 'legacy']);
  assert.equal(result.blocks[0].status, 'stale');
  assert.equal(result.blocks[0].errorMessage, null);
  assert.deepEqual(result.blocks[0].result, { value: 1 });
  assert.equal(result.blocks[1], blocks[1]);
  assert.equal(result.blocks[2].status, 'stale');
});


test('recalculation queue coalesces repeated edits without changing first-seen order', () => {
  assert.deepEqual(
    mergeRecalculationQueue(['a', 'b'], ['b', 'c', 'a', 'd']),
    ['a', 'b', 'c', 'd'],
  );
});


test('fixed Notebook blocks are excluded from automatic invalidation', () => {
  const deps = createAnalysisDependencies({
    section: 'descriptives', options: { analysisVariable: 'x-id' }, dataset,
  });
  const blocks = [
    { id: 'fixed', fixed: true, dependencies: deps, result: { value: 1 } },
    { id: 'live', fixed: false, dependencies: deps, result: { value: 2 } },
  ];
  const result = markAffectedNotebookBlocksStale(blocks, {
    changedColumnIds: ['x-id'], revision: 6,
  }, dataset.id);
  assert.equal(result.affectedCount, 1);
  assert.deepEqual(result.affectedIds, ['live']);
  assert.equal(result.blocks[0], blocks[0]);
  assert.equal(result.blocks[1].status, 'stale');
});
test('multivariate analyses track all selected numeric and label columns and row order', () => {
  const dependencies = createAnalysisDependencies({
    section: 'multivariate',
    options: { multivariateMethod: 'cluster', multivariateVariables: ['x-id', 'z-id'], multivariateLabelVariable: 'group-id' },
    dataset,
  });
  assert.deepEqual(dependencies.columnIds, ['group-id', 'x-id', 'z-id']);
  assert.equal(dependencies.rowOrderSensitive, true);
  assert.equal(dependencies.datasetWide, false);
});
test('MANOVA tracks selected response and predictor columns', () => {
  const dependencies = createAnalysisDependencies({
    section: 'multivariate',
    options: { multivariateMethod: 'manova', multivariateResponses: ['x-id', 'z-id'], multivariatePredictors: ['group-id'] },
    dataset,
  });
  assert.deepEqual(dependencies.columnIds, ['group-id', 'x-id', 'z-id']);
  assert.equal(dependencies.rowOrderSensitive, true);
  assert.equal(dependencies.datasetWide, false);
});


test('regression dependencies include weights and fail closed for custom formulas', () => {
  const weighted = createAnalysisDependencies({
    section: 'regression',
    options: { outcomeVariable: 'x-id', predictorVariable: 'z-id', regressionWeights: 'group-id' },
    dataset,
  });
  assert.deepEqual(weighted.columnIds, ['group-id', 'x-id', 'z-id']);
  assert.equal(weighted.datasetWide, false);
  assert.equal(isAnalysisAffected(weighted, { datasetId: dataset.id, changedColumnIds: ['group-id'] }), true);
  const formula = createAnalysisDependencies({
    section: 'regression',
    options: { outcomeVariable: 'x-id', predictorVariable: 'z-id', regressionFormula: 'score ~ age + group' },
    dataset,
  });
  assert.equal(formula.datasetWide, true);
});

test('ordinal regression tracks response, predictors, weights and offset', () => {
  const dependencies = createAnalysisDependencies({
    section: 'regression',
    options: {
      regressionModelType: 'ordinal',
      ordinalResponseVariable: 'group-id',
      ordinalPredictorVariables: ['x-id'],
      ordinalWeights: 'z-id',
      ordinalOffset: 'z-id',
      ordinalPlotVariable: 'x-id',
    },
    dataset,
  });
  assert.deepEqual(dependencies.columnIds, ['group-id', 'x-id', 'z-id']);
  assert.equal(dependencies.datasetWide, false);
});

test('survival dependencies include delayed entry, subject ID and weights', () => {
  const dependencies = createAnalysisDependencies({
    section: 'survival',
    options: {
      survivalTimeVariable: 'x-id',
      survivalStatusVariable: 'z-id',
      survivalGroupVariable: 'group-id',
      survivalStartVariable: 'x-id',
      survivalIdVariable: 'group-id',
      survivalWeightsVariable: 'z-id',
    },
    dataset,
  });
  assert.deepEqual(dependencies.columnIds, ['group-id', 'x-id', 'z-id']);
  assert.equal(dependencies.datasetWide, false);
  assert.equal(isAnalysisAffected(dependencies, { datasetId: dataset.id, changedColumnIds: ['z-id'] }), true);
});

test('multivariate dependencies follow the selected method-specific columns', () => {
  const ca = createAnalysisDependencies({
    section: 'multivariate',
    options: {
      multivariateMethod: 'ca',
      multivariateVariables: ['x-id'],
      multivariateCaRows: 'group-id',
      multivariateCaColumns: 'z-id',
    },
    dataset,
  });
  assert.deepEqual(ca.columnIds, ['group-id', 'z-id']);
  const lda = createAnalysisDependencies({
    section: 'multivariate',
    options: {
      multivariateMethod: 'lda',
      multivariateLdaGrouping: 'group-id',
      multivariateLdaPredictors: ['x-id', 'z-id'],
    },
    dataset,
  });
  assert.deepEqual(lda.columnIds, ['group-id', 'x-id', 'z-id']);
  const missing = createAnalysisDependencies({
    section: 'multivariate',
    options: { multivariateMethod: 'lda', multivariateLdaGrouping: 'group-id', multivariateLdaPredictors: [] },
    dataset,
  });
  assert.equal(missing.datasetWide, true);
});

test('dependency version mismatch invalidates old or unknown dependency snapshots', () => {
  const current = createAnalysisDependencies({ section: 'ttests', options: { outcomeVariable: 'x-id', groupVariable: 'group-id' }, dataset });
  assert.equal(current.dependencyVersion, 2);
  const old = { ...current, dependencyVersion: 1 };
  assert.equal(isAnalysisAffected(old, { datasetId: dataset.id, changedColumnIds: [] }), true);
});


test('a dependency edit interrupts an in-flight notebook block without discarding its last result', () => {
  const dependencies = createAnalysisDependencies({
    section: 'descriptives', options: { analysisVariable: 'x-id' }, dataset,
  });
  const block = {
    id: 'running-block',
    datasetId: dataset.id,
    status: 'running',
    statusBeforeRun: 'latest',
    result: { mean: 4 },
    dependencies,
  };
  const result = markAffectedNotebookBlocksStale([block], {
    datasetId: dataset.id,
    changedColumnIds: ['x-id'],
    revision: 8,
  }, dataset.id);
  const [updated] = result.blocks;
  assert.equal(result.affectedCount, 1);
  assert.deepEqual(result.affectedIds, ['running-block']);
  assert.equal(updated.status, 'stale');
  assert.equal(updated.statusBeforeRun, null);
  assert.equal(updated.staleRevision, 8);
  assert.deepEqual(updated.result, { mean: 4 });
});


test('switching to another dataset invalidates an otherwise unchanged analysis snapshot', () => {
  const dependencies = createAnalysisDependencies({
    section: 'descriptives',
    options: { analysisVariable: 'x-id' },
    dataset,
  });
  assert.equal(isAnalysisAffected(dependencies, { changedColumnIds: [] }, 'dataset-2'), true);
});


test('malformed partial dependency snapshots fail closed', () => {
  const valid = createAnalysisDependencies({
    section: 'descriptives', options: { analysisVariable: 'x-id' }, dataset,
  });
  assert.equal(isValidAnalysisDependencies(valid), true);
  const malformed = [
    { ...valid, columnIds: [], metadataColumnIds: [] },
    { ...valid, metadataColumnIds: [] },
    { ...valid, rowOrderSensitive: undefined },
    { ...valid, dependencyVersion: 1 },
  ];
  for (const dependencies of malformed) {
    assert.equal(isValidAnalysisDependencies(dependencies), false);
    assert.equal(isAnalysisAffected(dependencies, { changedColumnIds: [] }), true);
  }
  assert.equal(isValidAnalysisDependencies({
    dependencyVersion: 2, datasetWide: true, columnIds: [], metadataColumnIds: [],
  }), true);
});

// Merged from test/analysis-dependencies.test.js (2026-12-15).

const scoreGroupDataset = {
  id: 'dataset-1',
  variables: [{ id: 'score-id', name: 'score', type: 'number' }, { id: 'group-id', name: 'group', type: 'text' }],
};

test('known analyses receive narrow dependencies and unknown formulas fall back to dataset-wide', () => {
  const dependencies = createAnalysisDependencies({ section: 'descriptives', options: { analysisVariable: 'score-id' }, dataset: scoreGroupDataset });
  assert.equal(dependencies.datasetWide, false);
  assert.deepEqual(dependencies.columnIds, ['score-id']);
  assert.deepEqual(dependencies.metadataColumnIds, ['score-id']);
  const unknownFormula = createAnalysisDependencies({ section: 'regression', options: { regressionFormula: 'v1 ~ v2' }, dataset: scoreGroupDataset });
  assert.equal(unknownFormula.datasetWide, true);
});

test('unrelated column edits do not invalidate narrow analyses; dependent edits do', () => {
  const dependencies = createAnalysisDependencies({ section: 'descriptives', options: { analysisVariable: 'score-id' }, dataset: scoreGroupDataset });
  const change = {
    unknown: false, schemaChanged: false, columnOrderChanged: false,
    rowSetChanged: false, rowOrderChanged: false, changedColumnIds: ['group-id'], changedMetadataIds: [],
  };
  assert.equal(isAnalysisAffected(dependencies, change, 'dataset-1'), false);
  assert.equal(isAnalysisAffected(dependencies, { ...change, changedColumnIds: ['score-id'] }, 'dataset-1'), true);
  assert.equal(isAnalysisAffected(dependencies, { ...change, rowSetChanged: true }, 'dataset-1'), true);
});

test('row-order-sensitive analyses become stale while fixed results remain unchanged', () => {
  const dependencies = createAnalysisDependencies({ section: 'arima', options: { arimaValueVariable: 'score-id' }, dataset: scoreGroupDataset });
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

test('row filter columns are added to narrow dependencies; dataset-wide ones stay wide', async () => {
  const { withRowFilterDependencies } = await import('../src/services/analysis-dependencies.js');
  const filterDataset = {
    id: 'dataset-1',
    variables: [{ id: 'score-id', name: 'score', type: 'number' }, { id: 'group-id', name: 'group', type: 'text' }, { id: 'age-id', name: 'age', type: 'number' }],
  };
  const narrow = createAnalysisDependencies({ section: 'descriptives', options: { analysisVariable: 'score-id' }, dataset: filterDataset });
  const withFilter = withRowFilterDependencies(narrow, filterDataset, ['age', 'unknown']);
  assert.deepEqual(withFilter.columnIds, ['age-id', 'score-id']);
  assert.deepEqual(withFilter.metadataColumnIds, ['age-id', 'score-id']);
  assert.equal(withRowFilterDependencies(narrow, filterDataset, []), narrow);
  const wide = createAnalysisDependencies({ section: 'regression', options: { regressionFormula: 'v1 ~ v2' }, dataset: filterDataset });
  assert.equal(withRowFilterDependencies(wide, filterDataset, ['age']), wide);
});
