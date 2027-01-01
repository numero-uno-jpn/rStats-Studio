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
  const { revision: _revision, ...uncounted } = dataset;
  assert.equal(parseProjectSnapshot(uncounted).dataset.revision, 0, 'the changes are counted from here');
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


test('project snapshots preserve the append-only dataset audit log independently of Undo/Redo', () => {
  const datasetAudit = [{
    id: 'audit-1', action: 'edit', timestamp: 1234, datasetId: dataset.id,
    fromRevision: 1, toRevision: 2, beforeDataset: { id: dataset.id, rowCount: 1 },
    afterDataset: { id: dataset.id, rowCount: 1 }, summary: { changedRows: 1 },
    totalChanges: 1, truncated: false,
    changes: [{ type: 'cell', rowId: 'row-1', variableId: 'age', before: 41, after: 42 }],
  }];
  const snapshot = createProjectSnapshot(dataset, [], { datasetAudit });
  const restored = parseProjectSnapshot(snapshot);
  assert.deepEqual(restored.datasetAudit, datasetAudit);
  restored.datasetAudit[0].changes[0].after = 99;
  assert.equal(datasetAudit[0].changes[0].after, 42);
});

test('project snapshots reject malformed dataset audit records and changes', () => {
  assert.throws(() => createProjectSnapshot(dataset, [], {
    datasetAudit: [{ id: 'bad', action: 'edit', timestamp: 1, changes: [], totalChanges: -1 }],
  }), /audit entries are malformed/);
  assert.throws(() => createProjectSnapshot(dataset, [], {
    datasetAudit: [{ id: 'bad', action: 'edit', timestamp: 1, changes: [{ before: 1 }], totalChanges: 1 }],
  }), /audit changes are malformed/);
});

test('legacy project migration initializes an empty dataset audit log', () => {
  const restored = parseProjectSnapshot({ ...dataset, notebook: [] });
  assert.deepEqual(restored.datasetAudit, []);
});


test('project round-trip preserves value-free v2 audit events alongside legacy value-bearing entries', () => {
  const legacy = {
    id: 'legacy-audit', action: 'edit', timestamp: 100, datasetId: dataset.id,
    totalChanges: 1, truncated: false,
    changes: [{ type: 'cell', rowId: 'row-1', variableId: 'age', before: 41, after: 42 }],
  };
  const current = {
    schemaVersion: 2, valuePolicy: 'metadata-only',
    id: 'audit-v2', action: 'edit', timestamp: 200, datasetId: dataset.id,
    fromRevision: 7, toRevision: 8, totalChanges: 3, truncated: false,
    changes: [{ type: 'cell-changes', count: 3, affectedRowCount: 2, affectedColumnCount: 1 }],
  };
  const restored = parseProjectSnapshot(createProjectSnapshot(dataset, [], { datasetAudit: [legacy, current] }));
  assert.deepEqual(restored.datasetAudit, [legacy, current]);
  assert.equal(restored.datasetAudit[0].changes[0].after, 42);
  assert.equal(restored.datasetAudit[1].valuePolicy, 'metadata-only');
  assert.equal(JSON.stringify(restored.datasetAudit[1]).includes('42'), false);
});


test('project round-trip preserves independent report drafts and immutable Notebook block snapshots', () => {
  const reports = [{
    id: 'report-1',
    title: 'Primary outcome report',
    subtitle: 'Exploratory analysis',
    author: 'Research team',
    createdAt: '2026-12-15T00:00:00.000Z',
    updatedAt: '2026-12-15T00:10:00.000Z',
    dataset: { id: dataset.id, revision: 7, name: dataset.name, rows: 2, variables: 1 },
    includeDatasetSummary: true,
    includeToc: true,
    sections: [{
      id: 'section-1',
      sourceBlockId: 'analysis-1',
      sourceUpdatedAt: '2026-12-15T00:01:00.000Z',
      sourceDatasetRevision: 7,
      title: 'Age summary',
      comment: 'Review the distribution.',
      included: true,
      includeResult: true,
      includeComment: true,
      includeOptions: true,
      includeProvenance: true,
      snapshot: { id: 'analysis-1', result: { formatted: 'Mean = 42' }, options: { method: 'descriptives' } },
    }],
  }];
  const snapshot = createProjectSnapshot(dataset, [{ id: 'analysis-1' }], { reports });
  const restored = parseProjectSnapshot(snapshot);
  assert.deepEqual(restored.reports, reports);
  restored.reports[0].sections[0].snapshot.result.formatted = 'changed';
  assert.equal(reports[0].sections[0].snapshot.result.formatted, 'Mean = 42');
});

test('older project envelopes without optional reports remain backward compatible', () => {
  const snapshot = createProjectSnapshot(dataset, []);
  delete snapshot.reports;
  delete snapshot.integrity;
  const restored = parseProjectSnapshot(snapshot);
  assert.deepEqual(restored.reports, []);
});

test('project report validation rejects duplicate ids and malformed source snapshots', () => {
  const valid = {
    id: 'report-1', title: 'Report',
    sections: [{ id: 'section-1', sourceBlockId: 'block-1', snapshot: { id: 'block-1' } }],
  };
  assert.throws(() => createProjectSnapshot(dataset, [], { reports: [valid, valid] }), /ids must be unique/);
  assert.throws(() => createProjectSnapshot(dataset, [], {
    reports: [{ id: 'report-2', title: 'Broken', sections: [{ id: 'section-2', sourceBlockId: 'block-2' }] }],
  }), /report section is malformed/);
});

test('a report figure that is not a drawing is rejected when the file is read', () => {
  const withFigures = (figures) => [{
    id: 'report-1', title: 'Report',
    sections: [{ id: 'section-1', sourceBlockId: 'block-1', snapshot: { id: 'block-1', figures } }],
  }];
  const file = (figures) => {
    const project = JSON.parse(JSON.stringify(createProjectSnapshot(dataset, [], { reports: withFigures([]) })));
    project.reports = withFigures(figures);
    delete project.integrity;
    return project;
  };
  const figure = { title: 'Plot', svg: '<svg xmlns="http://www.w3.org/2000/svg"></svg>' };
  assert.deepEqual(parseProjectSnapshot(file([figure])).reports[0].sections[0].snapshot.figures, [figure]);
  for (const figures of [[null], ['plot'], [{}], [{ title: 'Plot' }], {}]) {
    assert.throws(() => parseProjectSnapshot(file(figures)), /report figure is malformed/, JSON.stringify(figures));
  }
});

test('project report version history is bounded and validated', () => {
  const base = { id: 'report-versions', title: 'Versioned', sections: [] };
  assert.doesNotThrow(() => createProjectSnapshot(dataset, [], {
    reports: [{ ...base, versions: [{ savedAt: '2026-12-15T00:00:00.000Z', snapshot: { ...base } }] }],
  }));
  assert.throws(() => createProjectSnapshot(dataset, [], {
    reports: [{ ...base, versions: [{ savedAt: 'now' }] }],
  }), /version history is malformed/);
  assert.throws(() => createProjectSnapshot(dataset, [], {
    reports: [{ ...base, versions: Array.from({ length: 6 }, (_, index) => ({ savedAt: String(index), snapshot: { ...base } })) }],
  }), /version history is malformed/);
});

test('infinite and undefined numbers in the results are the same after a file is saved and opened', () => {
  const values = { estimate: [1.5, Infinity, -Infinity], p: NaN, none: null, text: 'Infinity', nested: { limits: [[0.2, Infinity]] } };
  const source = createProjectSnapshot(dataset, [{ id: 'a', section: 'glm', revision: 0, result: { values } }]);
  const opened = parseProjectSnapshot(JSON.parse(JSON.stringify(source)));
  assert.deepEqual(opened.notebook[0].result.values, values);
  // A file from before: null stays null.
  const { integrity: _integrity, manifest: _manifest, ...old } = JSON.parse(JSON.stringify(source));
  old.notebook[0].result.values = { estimate: [1.5, null] };
  assert.deepEqual(parseProjectSnapshot(old).notebook[0].result.values, { estimate: [1.5, null] });
});

const item = { id: 'item-1', kind: 'chart', title: 'Histogram', createdAt: '2027-01-01T00:00:00.000Z', columns: ['age'], tables: {}, notes: { en: ['All rows.'] }, figures: [{ title: 'Histogram', svg: '<svg/>' }] };
const views = { tableOne: { targets: [{ column: 'var-1' }], columnWidths: { p: 80 } }, chart: { kind: 'histogram', x: 'var-1', options: { binWidth: 5 } } };

test('the settings of Table 1, the chart and what was put aside for reports are in the project', () => {
  const restored = parseProjectSnapshot(JSON.parse(serializeProjectSnapshot(dataset, [], { views, reportItems: [item] })));
  assert.deepEqual(restored.views, views);
  assert.deepEqual(restored.reportItems, [item]);
});

test('a project from before them opens without them, and a malformed one is refused', () => {
  const { reportItems, integrity, ...before } = createProjectSnapshot(dataset);
  const opened = parseProjectSnapshot(before);
  assert.equal(opened.views, undefined);
  assert.deepEqual(opened.reportItems, []);
  for (const bad of [{ views: [] }, { views: { chart: 'histogram' } }, { views: { tableOne: [] } }, { reportItems: {} }, { reportItems: [item, item] },
    { reportItems: [{ ...item, kind: 'other' }] }, { reportItems: [{ ...item, figures: [{}] }] }, { reportItems: [{ ...item, tables: { en: [{}] } }] }, { reportItems: [{ ...item, notes: null }] }]) {
    assert.throws(() => parseProjectSnapshot({ ...before, ...bad }), TypeError, JSON.stringify(bad));
  }
});
