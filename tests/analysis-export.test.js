import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysisExport } from '../src/services/analysis-export.js';

const dataset = {
  id: 'dataset-1',
  revision: 4,
  variables: [
    { id: 'score', name: 'score', type: 'number', role: 'continuous' },
    { id: 'group', name: 'group', type: 'factor', role: 'nominal', levels: ['A', 'B'] },
    { id: 'note', name: 'note', type: 'text', role: 'text' },
  ],
  rows: [
    { __rowId: 'r1', score: 10, group: 'A', note: 'private context' },
    { __rowId: 'r2', score: 20, group: 'B', note: 'not required' },
  ],
};

function record(overrides = {}) {
  return {
    id: 'analysis-1',
    section: 'ttests',
    datasetId: 'dataset-1',
    revision: 2,
    inputRevision: 2,
    resultRevision: 2,
    status: 'latest',
    fixed: false,
    engineName: 'rStats.js',
    engineVersion: '1.44.0',
    studioVersion: '0.2.0',
    locale: 'ja',
    dependencies: {
      datasetId: 'dataset-1',
      columnIds: ['score', 'group'],
      metadataColumnIds: ['score', 'group'],
      rowSetSensitive: true,
      rowOrderSensitive: false,
      schemaSensitive: false,
      datasetWide: false,
      dependencyVersion: 2,
    },
    result: { formatted: 'example' },
    ...overrides,
  };
}

test('portable export includes only the columns required by a current analysis', () => {
  const bundle = createAnalysisExport(record(), dataset, { exportedAt: '2026-12-13T00:00:00.000Z' });
  assert.equal(bundle.exportSchemaVersion, 1);
  assert.equal(bundle.exportedAt, '2026-12-13T00:00:00.000Z');
  assert.equal(bundle.software.engine.version, '1.44.0');
  assert.equal(bundle.software.studio.version, '0.2.0');
  assert.equal(bundle.analysis.locale, 'ja');
  assert.equal(bundle.reproducibility.available, true);
  assert.equal(bundle.reproducibility.reason, null);
  assert.equal(bundle.inputSnapshot.dataset.revision, 2);
  assert.equal(bundle.inputSnapshot.dataset.capturedFromRevision, 4);
  assert.deepEqual(bundle.inputSnapshot.dataset.variables.map((v) => v.name), ['score', 'group']);
  assert.deepEqual(bundle.inputSnapshot.dataset.rows, [
    { __rowId: 'r1', score: 10, group: 'A' },
    { __rowId: 'r2', score: 20, group: 'B' },
  ]);
});

test('portable export includes all columns for dataset-wide analyses', () => {
  const bundle = createAnalysisExport(record({
    dependencies: { datasetWide: true, dependencyVersion: 2, rowSetSensitive: true },
  }), dataset);
  assert.deepEqual(bundle.inputSnapshot.dataset.variables.map((v) => v.name), ['score', 'group', 'note']);
});

test('stale, fixed-after-edit, and unprovable row-set analyses never receive a misleading snapshot', () => {
  const stale = createAnalysisExport(record({ status: 'stale' }), dataset);
  assert.equal(stale.reproducibility.available, false);
  assert.equal(stale.reproducibility.reason, 'analysis-not-current');
  assert.equal(stale.inputSnapshot, null);

  const fixed = createAnalysisExport(record({ fixed: true, resultRevision: 2 }), dataset);
  assert.equal(fixed.reproducibility.reason, 'fixed-analysis-input-not-current');

  const rowInsensitive = createAnalysisExport(record({
    dependencies: { ...record().dependencies, rowSetSensitive: false },
  }), dataset);
  assert.equal(rowInsensitive.reproducibility.reason, 'row-set-equivalence-not-proven');
});

test('stale analysis exports use its immutable original input snapshot, not the edited worksheet', () => {
  const originalSnapshot = {
    schemaVersion: 1,
    dataset: {
      id: 'dataset-1',
      name: 'Study data',
      revision: 2,
      variables: dataset.variables.slice(0, 2),
      rows: [
        { __rowId: 'r1', score: 8, group: 'A' },
        { __rowId: 'r2', score: 14, group: 'B' },
      ],
    },
    dependencies: record().dependencies,
  };
  const editedDataset = {
    ...dataset,
    id: 'replacement-dataset',
    revision: 10,
    rows: [{ __rowId: 'new-row', score: 999, group: 'X', note: 'new private data' }],
  };
  const bundle = createAnalysisExport(record({
    status: 'stale',
    inputRevision: 2,
    datasetId: 'dataset-1',
    inputSnapshot: originalSnapshot,
  }), editedDataset);
  assert.equal(bundle.reproducibility.available, true);
  assert.equal(bundle.reproducibility.reason, null);
  assert.deepEqual(bundle.inputSnapshot.dataset.rows, originalSnapshot.dataset.rows);
  assert.equal(bundle.inputSnapshot.dataset.capturedFromRevision, 2);
  assert.equal(bundle.inputSnapshot.dataset.rows[0].score, 8);
  assert.equal(bundle.analysis.inputSnapshot, undefined);
});


test('comparison exports retain source reference, structured differences, and engine provenance', () => {
  const comparison = {
    equivalent: false,
    differenceCount: 1,
    differences: [{ path: 'result.statistic', kind: 'number', before: 2, after: 2.5, absoluteDifference: 0.5, relativeDifference: 0.25 }],
    truncated: false,
    comparedAt: '2026-12-13T00:00:00.000Z',
    sourceEngineName: 'rStats.js',
    sourceEngineVersion: '1.43.0',
    currentEngineName: 'rStats.js',
    currentEngineVersion: '1.44.0',
    sourceStudioVersion: '0.1.0',
    currentStudioVersion: '0.2.0',
  };
  const bundle = createAnalysisExport(record({
    fixed: true,
    comparisonOf: 'historical-analysis',
    comparison,
    result: { formatted: 'example', randomness: { seed: 1234, seedProvided: true, simulationUsed: true, generator: 'rStats.js' } },
  }), dataset);
  assert.equal(bundle.analysis.comparisonOf, 'historical-analysis');
  assert.deepEqual(bundle.analysis.result.randomness, { seed: 1234, seedProvided: true, simulationUsed: true, generator: 'rStats.js' });
  assert.deepEqual(bundle.analysis.comparison, comparison);
  assert.equal(bundle.analysis.engineVersion, '1.44.0');
});

test('dataset mismatch and missing dependency metadata do not attach current user data', () => {
  const mismatch = createAnalysisExport(record({ datasetId: 'another-dataset' }), dataset);
  assert.equal(mismatch.reproducibility.reason, 'dataset-mismatch');
  assert.equal(mismatch.inputSnapshot, null);

  const unknown = createAnalysisExport(record({ dependencies: null }), dataset);
  assert.equal(unknown.reproducibility.reason, 'dependency-metadata-unavailable');
  assert.equal(unknown.inputSnapshot, null);
});

test('analysis export validates its record and dataset arguments', () => {
  assert.throws(() => createAnalysisExport(null, dataset), /analysis record/);
  assert.throws(() => createAnalysisExport(record(), null), /valid dataset/);
});

test('the row filter goes with the data put together for an export', () => {
  const filtered = { ...dataset, rowFilter: { expression: 'group == "A"' } };
  assert.deepEqual(createAnalysisExport(record({ inputRevision: 4, resultRevision: 4 }), filtered).inputSnapshot.dataset.rowFilter, { expression: 'group == "A"' });
});

test('the open end of an interval is not lost in the file', async () => {
  const { analysisExportText } = await import('../src/services/analysis-export.js');
  assert.deepEqual(JSON.parse(analysisExportText({ analysis: { result: { confInt: [1.5, Infinity], low: -Infinity, none: NaN, missing: null } } })).analysis.result, { confInt: [1.5, 'Infinity'], low: '-Infinity', none: 'NaN', missing: null });
});
