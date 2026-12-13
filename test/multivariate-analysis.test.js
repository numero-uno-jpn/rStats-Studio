import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '@numero-uno-jpn/rstats/linalg';
import * as distributions from '@numero-uno-jpn/rstats/distributions';
import * as multivariate from '@numero-uno-jpn/rstats/multivariate';
import * as plot from '@numero-uno-jpn/rstats/plot';
import { formatMultivariateSummary, runMultivariateAnalysis } from '../src/services/multivariate-analysis.js';

const dataset = {
  id: 'fixture',
  variables: [
    { id: 'x', name: 'x', label: 'Measure X', type: 'number', role: 'continuous' },
    { id: 'y', name: 'y', label: 'Measure Y', type: 'number', role: 'continuous' },
    { id: 'z', name: 'z', label: 'Measure Z', type: 'number', role: 'continuous' },
    { id: 'id', name: 'subject', label: 'Subject', type: 'text', role: 'id' },
    { id: 'group', name: 'group', label: 'Group', type: 'factor', role: 'nominal' },
  ],
  rows: [
    { __rowId: 'r1', x: 1, y: 2, z: 5, subject: 'A', group: 'Control' },
    { __rowId: 'r2', x: 2, y: 4, z: 4, subject: 'B', group: 'Control' },
    { __rowId: 'r3', x: 3, y: 3, z: 2, subject: 'C', group: 'Treatment' },
    { __rowId: 'r4', x: 4, y: 7, z: 1, subject: 'D', group: 'Treatment' },
    { __rowId: 'r5', x: null, y: 5, z: 3, subject: 'E', group: 'Control' },
  ],
};
const engine = { core: { ...core, ...distributions }, multivariate, plot };

test('PCA delegates fit and biplot coordinates to rStats.js', async () => {
  const result = await runMultivariateAnalysis(dataset, {
    method: 'pca', variables: ['x', 'y', 'z'], center: true, scale: true,
    rank: '', tol: '', pc1: 1, pc2: 2, plotScale: 1, pcBiplot: false,
  }, engine);
  assert.equal(result.kind, 'multivariate-pca');
  assert.equal(result.nObs, 4);
  assert.equal(result.excludedRows, 1);
  assert.equal(result.fit.x.length, 4);
  assert.equal(result.plotData.layers.observations.length, 4);
  assert.deepEqual(result.plotData.layers.variables.map((row) => row.variable), ['Measure X', 'Measure Y', 'Measure Z']);
  assert.match(formatMultivariateSummary(result, 'ja'), /主成分分析/);
});

test('hierarchical clustering delegates distances, linkage, partition and dendrogram to rStats.js', async () => {
  const result = await runMultivariateAnalysis(dataset, {
    method: 'cluster', variables: ['x', 'y'], labelVariable: 'id',
    distance: 'euclidean', linkage: 'complete', clusters: '2', height: '',
    members: '', hang: 0.1, diag: false, upper: false,
  }, engine);
  assert.equal(result.kind, 'multivariate-cluster');
  assert.equal(result.nObs, 4);
  assert.equal(result.excludedRows, 1);
  assert.equal(result.fit.merge.length, 3);
  assert.equal(result.partition.values.length, 4);
  assert.ok(result.silhouette);
  assert.equal(result.silhouette.silWidth.length, 4);
  assert.ok(Number.isFinite(result.silhouette.avgWidth));
  assert.deepEqual(result.partition.names, ['A', 'B', 'C', 'D']);
  assert.equal(result.plotData.layers.segments.length, 9);
  assert.match(formatMultivariateSummary(result, 'de'), /Hierarchische Clusteranalyse/);
});


test('k-means delegates clustering and silhouette to rStats.js and replays from its saved seed', async () => {
  const options = {
    method: 'kmeans', variables: ['x', 'y'], labelVariable: 'id',
    centers: 2, algorithm: 'Lloyd', iterMax: 50, nstart: 5,
    seed: '12345', kmeansX: 'x', kmeansY: 'y', silhouette: true,
  };
  const first = await runMultivariateAnalysis(dataset, options, engine);
  const replay = await runMultivariateAnalysis(dataset, options, engine);
  assert.equal(first.kind, 'multivariate-kmeans');
  assert.equal(first.nObs, 4);
  assert.equal(first.excludedRows, 1);
  assert.equal(first.fit.cluster.length, 4);
  assert.equal(first.fit.centers.values.length, 2);
  assert.equal(first.plotData.layers.observations.length, 4);
  assert.equal(first.plotData.layers.centers.length, 2);
  assert.ok(first.silhouette);
  assert.equal(first.randomness.seed, 12345);
  assert.deepEqual(replay.fit.cluster, first.fit.cluster);
  assert.deepEqual(replay.fit.centers.values, first.fit.centers.values);
  assert.match(formatMultivariateSummary(first, 'en'), /K-means clustering/);
});


test('LDA delegates fitting and posterior/discriminant predictions to rStats.js', async () => {
  const result = await runMultivariateAnalysis(dataset, {
    method: 'lda', grouping: 'group', ldaPredictors: ['x', 'y'],
    ldaTol: '1e-4', ldaNaAction: 'omit', ldaCV: false, ldaDimen: '2',
  }, engine);
  assert.equal(result.kind, 'multivariate-lda');
  assert.equal(result.nObs, 4);
  assert.equal(result.nInput, 5);
  assert.equal(result.omittedRows, 1);
  assert.match(result.formula, /v5 ~ v1 \+ v2/);
  assert.equal(result.fit.N, 4);
  assert.deepEqual(result.classNames, ['Control', 'Treatment']);
  assert.equal(result.prediction.class.length, 4);
  assert.equal(result.prediction.posterior.values.length, 4);
  assert.equal(result.prediction.x.values.length, 4);
  assert.ok(result.plotData.scores.every((row) => Number.isFinite(row.x)));
  assert.match(formatMultivariateSummary(result, 'ja'), /線形判別分析/);
});

test('LDA naAction exclude keeps padded predictions aligned with original row IDs', async () => {
  const result = await runMultivariateAnalysis(dataset, {
    method: 'lda', grouping: 'group', ldaPredictors: ['x', 'y'],
    ldaNaAction: 'exclude', ldaCV: false,
  }, engine);
  assert.equal(result.fit.naAction.type, 'exclude');
  assert.deepEqual(result.fit.naAction.omitted, [4]);
  assert.equal(result.prediction.class.length, dataset.rows.length);
  assert.equal(result.plotData.scores.length, dataset.rows.length);
  assert.equal(result.plotData.scores[4].label, 'r5');
  assert.equal(result.plotData.scores[4].group, 'Control');
  assert.equal(result.plotData.scores[4].predicted, '');
  assert.ok(Number.isNaN(result.plotData.scores[4].x));
});

test('LDA delegates predictions for external newdata to rStats.js and preserves predictor order', async () => {
  const result = await runMultivariateAnalysis(dataset, {
    method: 'lda', grouping: 'group', ldaPredictors: ['x', 'y'],
    ldaTol: '1e-4', ldaNaAction: 'omit', ldaCV: false, ldaDimen: '2',
    ldaNewdata: '1.5, 2.5\\n3.5, 6',
  }, engine);
  assert.equal(result.externalPrediction.class.length, 2);
  assert.equal(result.externalPrediction.posterior.values.length, 2);
  assert.equal(result.externalPredictionRows.length, 2);
  assert.deepEqual(result.externalPredictionRows.map((row) => row.observation), [1, 2]);
  assert.ok(result.externalPredictionRows.every((row) => row.probabilities.length === result.classNames.length));
  await assert.rejects(
    runMultivariateAnalysis(dataset, {
      method: 'lda', grouping: 'group', ldaPredictors: ['x', 'y'], ldaNewdata: '1, 2, 3',
    }, engine),
    /exactly 2, comma-separated values/,
  );
});

test('MANOVA delegates multivariate tests and missing-value handling to rStats.js', async () => {
  const result = await runMultivariateAnalysis(dataset, {
    method: 'manova', responses: ['x', 'y'], predictors: ['group'],
    manovaTol: '1e-7', manovaNaAction: 'omit', manovaIntercept: false,
  }, engine);
  assert.equal(result.kind, 'multivariate-manova');
  assert.equal(result.nObs, 4);
  assert.equal(result.nInput, 5);
  assert.equal(result.omittedRows, 1);
  assert.match(result.formula, /cbind\(v1, v2\) ~ v5/);
  for (const name of ['Pillai', 'Wilks', 'Hotelling-Lawley', 'Roy']) {
    assert.ok(result.summary[name]);
    assert.ok(result.summary[name].rows.length > 0);
    assert.ok(result.summary[name].cols.length > 0);
    assert.equal(result.summary[name].values.length, result.summary[name].rows.length);
  }
  assert.match(formatMultivariateSummary(result, 'ja'), /多変量分散分析/);
  assert.match(formatMultivariateSummary(result, 'en'), /Pillai/);
});

test('multivariate analysis rejects invalid selections rather than computing locally', async () => {
  await assert.rejects(
    runMultivariateAnalysis(dataset, { method: 'pca', variables: ['x'] }, engine),
    /at least two numeric variables/,
  );
  await assert.rejects(
    runMultivariateAnalysis(dataset, { method: 'cluster', variables: ['x', 'y'], clusters: '2', height: '1' }, engine),
    /either a cluster count or a cut height/,
  );
});
