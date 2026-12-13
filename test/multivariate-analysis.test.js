import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '@numero-uno-jpn/rstats/linalg';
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
  ],
  rows: [
    { __rowId: 'r1', x: 1, y: 2, z: 5, subject: 'A' },
    { __rowId: 'r2', x: 2, y: 1, z: 4, subject: 'B' },
    { __rowId: 'r3', x: 3, y: 4, z: 2, subject: 'C' },
    { __rowId: 'r4', x: 4, y: 3, z: 1, subject: 'D' },
    { __rowId: 'r5', x: null, y: 5, z: 3, subject: 'E' },
  ],
};
const engine = { core, multivariate, plot };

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
