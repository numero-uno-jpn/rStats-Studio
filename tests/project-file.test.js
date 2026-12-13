import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROJECT_FORMAT,
  PROJECT_SCHEMA_VERSION,
  createProjectSnapshot,
  parseProjectSnapshot,
  serializeProjectSnapshot,
} from '../src/services/project-file.js';

const dataset = {
  id: 'dataset-1',
  name: 'Clinical data',
  revision: 7,
  variables: [{ id: 'var-1', name: 'age', type: 'number', role: 'continuous' }],
  rows: [{ __rowId: 'row-1', age: 42 }, { __rowId: 'row-2', age: null }],
};

test('project snapshot stores complete dataset, notebook, locale, and schema provenance', () => {
  const notebook = [{
    id: 'analysis-1',
    options: { method: 'welch', etsSeed: '1234' },
    result: { statistic: 2, randomness: { seed: 1234, seedProvided: true, simulationUsed: true, generator: 'rStats.js' } },
    fixed: true,
    comparisonOf: 'analysis-source',
    comparison: {
      equivalent: false,
      differenceCount: 1,
      differences: [{ path: 'result.statistic', before: 2, after: 3 }],
      sourceEngineVersion: '1.43.0',
      currentEngineVersion: '1.44.0',
    },
    inputSnapshot: {
      schemaVersion: 1,
      dataset: { id: 'dataset-1', revision: 7, variables: dataset.variables, rows: dataset.rows },
      dependencies: { dependencyVersion: 1, datasetWide: false, columnIds: ['var-1'] },
    },
  }];
  const snapshot = createProjectSnapshot(dataset, notebook, {
    locale: 'ja', exportedAt: '2026-12-13T00:00:00.000Z', studioVersion: '0.2.0',
  });
  assert.equal(snapshot.format, PROJECT_FORMAT);
  assert.equal(snapshot.schemaVersion, PROJECT_SCHEMA_VERSION);
  assert.equal(snapshot.preferences.locale, 'ja');
  assert.equal(snapshot.software.version, '0.2.0');
  assert.deepEqual(snapshot.dataset, dataset);
  assert.deepEqual(snapshot.notebook, notebook);
  assert.equal(snapshot.notebook[0].comparisonOf, 'analysis-source');
  assert.equal(snapshot.notebook[0].comparison.currentEngineVersion, '1.44.0');
  assert.equal(snapshot.notebook[0].options.etsSeed, '1234');
  assert.equal(snapshot.notebook[0].result.randomness.seed, 1234);
  snapshot.dataset.rows[0].age = 99;
  assert.equal(dataset.rows[0].age, 42);
});

test('project JSON round-trips without changing stable ids, types, missing values, or notebook order', () => {
  const notebook = [{ id: 'a' }, { id: 'b' }];
  const restored = parseProjectSnapshot(JSON.parse(serializeProjectSnapshot(dataset, notebook)));
  assert.deepEqual(restored.dataset, dataset);
  assert.deepEqual(restored.notebook, notebook);
  assert.equal(restored.dataset.rows[1].age, null);
});

test('project snapshots preserve bounded Undo/Redo transitions as full dataset states', () => {
  const before = { ...dataset, revision: 6, rows: [{ __rowId: 'row-1', age: 41 }] };
  const after = { ...dataset, revision: 7, rows: [{ __rowId: 'row-1', age: 42 }] };
  const history = {
    undo: [{ before, after, group: 'worksheet', timestamp: 123, summary: { changedRows: 1 } }],
    redo: [],
  };
  const snapshot = createProjectSnapshot(dataset, [], { datasetHistory: history });
  const restored = parseProjectSnapshot(snapshot);
  assert.deepEqual(restored.datasetHistory, history);
  restored.datasetHistory.undo[0].before.rows[0].age = 0;
  assert.equal(before.rows[0].age, 41);
});

test('legacy local project data migrates to the current versioned envelope', () => {
  const restored = parseProjectSnapshot({ ...dataset, notebook: [{ id: 'old-analysis' }] });
  assert.equal(restored.schemaVersion, PROJECT_SCHEMA_VERSION);
  assert.equal(restored.format, PROJECT_FORMAT);
  assert.deepEqual(restored.dataset, dataset);
  assert.deepEqual(restored.notebook, [{ id: 'old-analysis' }]);
  assert.equal(restored.preferences.locale, 'en');
});

test('future schema versions fail explicitly instead of being partially loaded', () => {
  assert.throws(() => parseProjectSnapshot({
    format: PROJECT_FORMAT, schemaVersion: PROJECT_SCHEMA_VERSION + 1,
    dataset, notebook: [], preferences: { locale: 'en' },
  }), /supports up to/);
});

test('malformed project structures and duplicate stable identifiers are rejected', () => {
  assert.throws(() => createProjectSnapshot({ variables: [], rows: [{ age: 1 }] }), /unique stable __rowId/);
  assert.throws(() => createProjectSnapshot({
    variables: [{ id: 'x', name: 'age' }, { id: 'x', name: 'weight' }], rows: [],
  }), /must be unique/);
  assert.throws(() => parseProjectSnapshot([]), /JSON object/);
  assert.throws(() => parseProjectSnapshot({
    format: PROJECT_FORMAT, schemaVersion: PROJECT_SCHEMA_VERSION, dataset: {}, notebook: [],
  }), /variables and rows/);
});
