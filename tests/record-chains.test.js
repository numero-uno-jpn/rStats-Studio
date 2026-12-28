import test from 'node:test';
import assert from 'node:assert/strict';
import { columnsRead } from '../src/services/analysis-dependencies.js';
import { chainRoots, sourceIds } from '../src/services/record-chains.js';

const card = (id, at, dependencies = {}, more = {}) => ({ id, section: 'x', createdAt: `2026-12-28T10:${at}:00Z`, dependencies: { columnIds: [], ...dependencies }, ...more });
const made = (id, recordId) => ({ id, name: id, derivedFrom: { live: false, op: 'analysis', analysis: { recordId } } });
const roots = (records, variables) => Object.fromEntries(chainRoots(records, variables));

test('an analysis goes on from the model it used, and from the analysis a column was made by', () => {
  const variables = [made('cluster', 'k'), { id: 'coded', derivedFrom: { live: true, op: 'recode', sources: ['cluster'] } }, { id: 'age' }];
  const records = [card('k', '01'), card('direct', '02', { columnIds: ['age', 'cluster'] }), card('coded', '03', { columnIds: ['coded'] }), card('model', '04'),
    card('cook', '05', { models: [{ id: 'model' }] }), card('next to it', '06', { columnIds: ['age'] }), card('whole', '07', { columnIds: ['cluster'], datasetWide: true })];
  assert.deepEqual(roots(records, variables), { k: 'k', direct: 'k', coded: 'k', model: 'model', cook: 'model', 'next to it': 'next to it', whole: 'whole' });
});

test('a card without the kept models is read from its settings, and a column that is gone from what the card kept', () => {
  assert.deepEqual(sourceIds({ id: 'a', section: 'rs:f', options: { generatedForms: { 'rs:f': { values: { model: { card: 'm' } } } } } }), ['m']);
  assert.deepEqual(sourceIds(card('a', '01', { columnIds: ['cluster'] }, { inputSnapshot: { dataset: { variables: [made('cluster', 'k')] } } })), ['k']);
});

test('what goes on from a later step belongs to the first one; of two sources the later leads; one that is gone does not count', () => {
  const records = [card('a', '01'), card('b', '02', { models: [{ id: 'a' }] }), card('c', '03', { models: [{ id: 'b' }] }), card('other', '04'),
    card('compare', '05', { models: [{ id: 'a' }, { id: 'other' }] }), card('orphan', '06', { models: [{ id: 'deleted' }] })];
  assert.deepEqual(roots(records), { a: 'a', b: 'a', c: 'a', other: 'other', compare: 'other', orphan: 'orphan' });
});

test('a model with a formula depends on the whole data, but goes on only from the columns it names', () => {
  const model = card('model', '02', { datasetWide: true }, {
    section: 'glm', options: { glmResponseVariable: 'y', glmFormula: 'Y ~ Cluster', glmPredictorVariables: [] },
    formulaColumns: [{ id: 'y', name: 'Y', label: 'Y' }, { id: 'cluster', name: 'Cluster', label: 'Cluster' }, { id: 'age', name: 'Age', label: 'Age' }],
  });
  assert.deepEqual(columnsRead(model), ['y', 'cluster']);
  assert.deepEqual(sourceIds(model, [made('cluster', 'k'), made('age', 'other')]), ['k']);
});

test('cards that refer to each other end', () => {
  const records = [card('a', '01', { models: [{ id: 'b' }] }), card('b', '02', { models: [{ id: 'a' }] }), card('c', '03', { models: [{ id: 'a' }] })];
  assert.deepEqual(roots(records), { a: 'a', b: 'b', c: 'c' });
});
