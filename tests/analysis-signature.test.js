import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysisDependencies, withRowFilterDependencies } from '../src/services/analysis-dependencies.js';
import { createAnalysisInputSnapshot } from '../src/services/analysis-input-snapshot.js';
import { analysisSignature, classifyCard } from '../src/services/analysis-signature.js';

// The rows of the table in docs/NOTEBOOK_DATA_CHANGES.ja.md §6, on a t-test card (Score by Group).
function baseDataset() {
  return {
    id: 'data-1', name: 'Study', revision: 0,
    variables: [
      { id: 'group', name: 'Group', type: 'text', role: 'nominal' },
      { id: 'score', name: 'Score', type: 'number', role: 'continuous' },
      { id: 'age', name: 'Age', type: 'number', role: 'continuous' },
    ],
    rows: [
      { __rowId: 'r1', Group: 'A', Score: 1, Age: 30 },
      { __rowId: 'r2', Group: 'B', Score: 2, Age: 40 },
      { __rowId: 'r3', Group: 'A', Score: 3, Age: 50 },
    ],
  };
}

function cardFor(dataset, section = 'ttests', options = { ttestMode: 'independent', outcomeVariable: 'score', groupVariable: 'group' }, extra = {}) {
  const dependencies = withRowFilterDependencies(createAnalysisDependencies({ section, options, dataset }), dataset, []);
  return {
    id: 'card', section, status: 'latest', datasetId: dataset.id, dependencies,
    inputSnapshot: createAnalysisInputSnapshot(dataset, dependencies),
    signature: analysisSignature(dataset, dependencies), ...extra,
  };
}

const edit = (dataset, change) => ({ ...dataset, ...change(dataset) });
const state = (card, dataset) => classifyCard(card, dataset).state;

test('§6-1 a cell of a column the card does not use: still latest', () => {
  const data = baseDataset();
  const card = cardFor(data);
  assert.equal(state(card, edit(data, (d) => ({ rows: d.rows.map((r) => (r.__rowId === 'r1' ? { ...r, Age: 99 } : r)) }))), 'latest');
});

test('§6-2 a cell of a used column: stale; §6-16 undo brings it back to latest', () => {
  const data = baseDataset();
  const card = cardFor(data);
  const edited = edit(data, (d) => ({ rows: d.rows.map((r) => (r.__rowId === 'r1' ? { ...r, Score: 10 } : r)) }));
  assert.equal(state(card, edited), 'stale');
  assert.equal(state(card, baseDataset()), 'latest', 'same values again: same signature');
});

test('§6-3 rows added or removed: stale', () => {
  const data = baseDataset();
  const card = cardFor(data);
  assert.equal(state(card, edit(data, (d) => ({ rows: [...d.rows, { __rowId: 'r4', Group: 'B', Score: 4, Age: 20 }] }))), 'stale');
  assert.equal(state(card, edit(data, (d) => ({ rows: d.rows.slice(1) }))), 'stale');
});

test('§6-4 rows reordered: only order-dependent analyses change', () => {
  const data = baseDataset();
  const reordered = edit(data, (d) => ({ rows: [...d.rows].reverse() }));
  assert.equal(state(cardFor(data), reordered), 'latest');
  const series = cardFor(data, 'arima', { arimaValueVariable: 'score', arimaOrderVariable: 'age' });
  assert.equal(state(series, reordered), 'stale');
});

test('§6-5 a column added and §6-7 a used column renamed: still latest', () => {
  const data = baseDataset();
  const card = cardFor(data);
  assert.equal(state(card, edit(data, (d) => ({ variables: [...d.variables, { id: 'new', name: 'New', type: 'number', role: 'continuous' }] }))), 'latest');
  const renamed = edit(data, (d) => ({
    variables: d.variables.map((v) => (v.id === 'score' ? { ...v, name: 'Points' } : v)),
    rows: d.rows.map(({ Score, ...r }) => ({ ...r, Points: Score })),
  }));
  assert.equal(state(card, renamed), 'latest');
});

test('§6-6 a used column deleted: blocked, with the column named', () => {
  const data = baseDataset();
  const card = cardFor(data);
  const result = classifyCard(card, edit(data, (d) => ({ variables: d.variables.filter((v) => v.id !== 'score') })));
  assert.equal(result.state, 'blocked');
  assert.deepEqual(result.reasons, [{ kind: 'missing', columnId: 'score', name: 'Score' }]);
});

test('§6-8 a used numeric column becomes text: blocked; §6-9 its role changes: stale (recalculation decides)', () => {
  const data = baseDataset();
  const card = cardFor(data);
  const text = classifyCard(card, edit(data, (d) => ({ variables: d.variables.map((v) => (v.id === 'score' ? { ...v, type: 'text' } : v)) })));
  assert.equal(text.state, 'blocked');
  assert.equal(text.reasons[0].kind, 'notNumeric');
  assert.equal(state(card, edit(data, (d) => ({ variables: d.variables.map((v) => (v.id === 'score' ? { ...v, role: 'ordinal' } : v)) }))), 'stale');
});

test('§6-10 missing codes or level order of a used column: stale', () => {
  const data = baseDataset();
  const card = cardFor(data);
  assert.equal(state(card, edit(data, (d) => ({ variables: d.variables.map((v) => (v.id === 'score' ? { ...v, missingCodes: ['3'] } : v)) }))), 'stale');
  assert.equal(state(card, edit(data, (d) => ({ variables: d.variables.map((v) => (v.id === 'group' ? { ...v, levels: ['B', 'A'] } : v)) }))), 'stale');
});

test('§6-11 a used column excluded: blocked', () => {
  const data = baseDataset();
  const result = classifyCard(cardFor(data), edit(data, (d) => ({ variables: d.variables.map((v) => (v.id === 'group' ? { ...v, excluded: true } : v)) })));
  assert.equal(result.state, 'blocked');
  assert.equal(result.reasons[0].kind, 'excluded');
});

test('§6-12 the row filter changes: stale', () => {
  const data = baseDataset();
  assert.equal(state(cardFor(data), { ...data, rowFilter: { expression: 'Age > 35' } }), 'stale');
});

test('§6-13/14 another dataset: otherData, with whether the names match', () => {
  const data = baseDataset();
  const card = cardFor(data);
  const sameNames = classifyCard(card, { ...baseDataset(), id: 'data-2' });
  assert.equal(sameNames.state, 'otherData');
  assert.equal(sameNames.canRunOnCurrent, true);
  const otherNames = classifyCard(card, { id: 'data-3', variables: [{ id: 'x', name: 'X', type: 'number' }], rows: [] });
  assert.equal(otherNames.canRunOnCurrent, false);
});

test('a failed recalculation stays failed until its data change; running and unsigned cards keep their status', () => {
  const data = baseDataset();
  const card = cardFor(data);
  const edited = edit(data, (d) => ({ rows: d.rows.map((r) => (r.__rowId === 'r1' ? { ...r, Score: 10 } : r)) }));
  const failed = { ...card, status: 'error', errorSignature: analysisSignature(edited, card.dependencies) };
  assert.equal(state(failed, edited), 'error');
  assert.equal(state(failed, edit(edited, (d) => ({ rows: d.rows.map((r) => (r.__rowId === 'r2' ? { ...r, Score: 20 } : r)) }))), 'stale');
  assert.equal(state({ ...card, status: 'running' }, edited), 'running');
  assert.equal(state({ ...card, signature: undefined, status: 'stale' }, data), 'stale');
});

test('the signature is remembered per data object (no recomputation)', () => {
  const data = baseDataset();
  const card = cardFor(data);
  const first = analysisSignature(data, card.dependencies);
  data.rows[0].Score = 999; // mutating in place is not how the app changes data; the cached value stays
  assert.equal(analysisSignature(data, card.dependencies), first);
});

test('a column that is not used in analyses can still be read by the row filter', () => {
  const data = { ...baseDataset(), rowFilter: { expression: 'Age > 30' } };
  data.variables[2].excluded = true;
  const options = { ttestMode: 'independent', outcomeVariable: 'score', groupVariable: 'group' };
  const dependencies = withRowFilterDependencies(createAnalysisDependencies({ section: 'ttests', options, dataset: data }), data, ['Age']);
  const card = cardFor(data, 'ttests', options, { dependencies, inputSnapshot: createAnalysisInputSnapshot(data, dependencies), signature: analysisSignature(data, dependencies) });
  assert.equal(state(card, data), 'latest');
  const edited = edit(data, (d) => ({ rows: d.rows.map((r) => ({ ...r, Score: r.Score + 1 })) }));
  assert.equal(state(card, edited), 'stale');
  // Saved before the filter's columns were kept apart.
  const { filterOnlyColumnIds: _new, ...before } = dependencies;
  assert.equal(state({ ...card, dependencies: before }, edited), 'stale');
  // A column of the analysis itself still blocks it.
  assert.equal(state(card, edit(data, (d) => ({ variables: d.variables.map((v) => (v.id === 'score' ? { ...v, excluded: true } : v)) }))), 'blocked');
});
