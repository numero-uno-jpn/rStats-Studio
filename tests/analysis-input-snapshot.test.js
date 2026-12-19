import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysisInputSnapshot } from '../src/services/analysis-input-snapshot.js';

const dataset = {
  id: 'dataset-1',
  name: 'Study data',
  revision: 12,
  variables: [
    { id: 'x', name: 'score', type: 'number', role: 'continuous', levels: null },
    { id: 'g', name: 'group', type: 'factor', role: 'nominal', levels: ['A', 'B'] },
    { id: 'z', name: 'private-note', type: 'text', role: 'text' },
  ],
  rows: [
    { __rowId: 'r1', score: 10, group: 'A', 'private-note': 'not needed' },
    { __rowId: 'r2', score: null, group: 'B', 'private-note': 'also not needed' },
  ],
};

const dependencies = {
  datasetId: 'dataset-1',
  columnIds: ['x', 'g'],
  metadataColumnIds: ['x', 'g'],
  rowSetSensitive: true,
  rowOrderSensitive: false,
  schemaSensitive: false,
  datasetWide: false,
  dependencyVersion: 2,
};

test('captures only the exact dependency columns and all row identities at the execution revision', () => {
  const snapshot = createAnalysisInputSnapshot(dataset, dependencies);
  assert.equal(snapshot.schemaVersion, 1);
  assert.equal(snapshot.dataset.id, 'dataset-1');
  assert.equal(snapshot.dataset.revision, 12);
  assert.deepEqual(snapshot.dataset.variables.map((v) => v.id), ['x', 'g']);
  assert.deepEqual(snapshot.dataset.rows, [
    { __rowId: 'r1', score: 10, group: 'A' },
    { __rowId: 'r2', score: null, group: 'B' },
  ]);
  assert.deepEqual(snapshot.dependencies, dependencies);
  snapshot.dataset.variables[0].levels = ['mutated'];
  snapshot.dataset.rows[0].score = 99;
  assert.equal(dataset.variables[0].levels, null);
  assert.equal(dataset.rows[0].score, 10);
});

test('dataset-wide or unproven dependencies capture every variable', () => {
  const snapshot = createAnalysisInputSnapshot(dataset, { ...dependencies, datasetWide: true, columnIds: [] });
  assert.deepEqual(snapshot.dataset.variables.map((v) => v.id), ['x', 'g', 'z']);
  assert.equal(snapshot.dataset.rows[0]['private-note'], 'not needed');
});

test('invalid dependency metadata, missing columns, and unstable row ids do not produce a partial snapshot', () => {
  assert.equal(createAnalysisInputSnapshot(dataset, null), null);
  assert.equal(createAnalysisInputSnapshot(dataset, { ...dependencies, dependencyVersion: 1 }), null);
  assert.equal(createAnalysisInputSnapshot(dataset, { ...dependencies, columnIds: ['missing'] }), null);
  assert.equal(createAnalysisInputSnapshot({ ...dataset, rows: [{ score: 1 }] }, dependencies), null);
});

// Merged from test/analysis-input-snapshot.test.js (2026-12-15).

test('analysis snapshots retain row source metadata only for dependent variables',()=>{
  const dataset={
    id:'source-fixture',name:'Source fixture',revision:3,
    variables:[{id:'score-id',name:'Score',type:'number'},{id:'group-id',name:'Group',type:'text'}],
    rows:[{
      __rowId:'r1',Score:null,Group:'A',__sourceRowName:'case-1',
      __importMeta:{'score-id':{missingTag:'a'},'group-id':{userMissingValue:'UNK'}},
    }],
  };
  const snapshot=createAnalysisInputSnapshot(dataset,{dependencyVersion:2,datasetWide:false,columnIds:['score-id']});
  assert.equal(snapshot.dataset.rows[0].__sourceRowName,'case-1');
  assert.deepEqual(snapshot.dataset.rows[0].__importMeta,{'score-id':{missingTag:'a'}});
  assert.equal('group-id' in snapshot.dataset.rows[0].__importMeta,false);
});

test('the input snapshot keeps the row filter and variable definitions with the source values', () => {
  const source = {
    id: 'd', name: 'D', revision: 2, rowFilter: { expression: 'age > 1' },
    variables: [{ id: 'age-id', name: 'age', type: 'number', role: 'continuous', missingCodes: ['-99'] }],
    rows: [{ __rowId: 'r1', age: -99 }, { __rowId: 'r2', age: 5 }],
  };
  const snapshot = createAnalysisInputSnapshot(source, { dependencyVersion: 2, datasetWide: false, columnIds: ['age-id'] });
  assert.deepEqual(snapshot.dataset.rowFilter, { expression: 'age > 1' });
  assert.deepEqual(snapshot.dataset.variables[0].missingCodes, ['-99']);
  assert.deepEqual(snapshot.dataset.rows.map((row) => row.age), [-99, 5]);
});
