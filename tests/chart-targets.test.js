import test from 'node:test';
import assert from 'node:assert/strict';
import { chartTarget, equalsCondition } from '../src/charts/chart-targets.js';
import { applyRowFilter } from '../src/services/row-filter.js';

const variables = [
  { id: 'v1', name: 'dose level', type: 'integer' },
  { id: 'v2', name: 'sex', type: 'text' },
  { id: 'v3', name: 'score', type: 'number' },
  { id: 'v4', name: 'site', type: 'text' },
];
const rows = [
  { __rowId: 'r1', 'dose level': 1, sex: 'F', score: 2, site: 'A "north"' },
  { __rowId: 'r2', 'dose level': 1, sex: 'M', score: 4, site: 'B' },
  { __rowId: 'r3', 'dose level': 2, sex: 'F', score: 4.5, site: 'A "north"' },
  { __rowId: 'r4', 'dose level': 2, sex: 'F', score: 6, site: 'B' },
  { __rowId: 'r5', 'dose level': 3, sex: 'M', score: 8, site: 'B' },
];
const column = (name) => ({ name, numeric: ['integer', 'number'].includes(variables.find((v) => v.name === name).type) });
// The condition, read by the row filter, keeps the same rows as the target.
const filtered = (condition) => applyRowFilter(rows, variables, condition).rows.map((row) => row.__rowId);

test('a bar: the rows of its category and group, as a row-filter condition (quoted names, numeric and text values)', () => {
  const payload = { kind: 'bar', rows, columns: { x: column('dose level'), group: column('sex') } };
  const target = chartTarget(payload, { x: '2', group: 'F', y: 2 });
  assert.deepEqual(target.rowIds, ['r3', 'r4']);
  assert.equal(target.condition, '`dose level` == 2 & sex == "F"');
  assert.deepEqual(filtered(target.condition), target.rowIds);
  const quoted = chartTarget({ kind: 'bar', rows, columns: { x: column('site') } }, { x: 'A "north"', group: null });
  assert.deepEqual(quoted.rowIds, ['r1', 'r3']);
  assert.deepEqual(filtered(quoted.condition), quoted.rowIds);
});

test('a histogram cell: (x0, x1], the first cell including its lower end', () => {
  const payload = { kind: 'histogram', rows, columns: { x: column('score') }, firstEdge: 2 };
  const first = chartTarget(payload, { x0: 2, x1: 4, group: null });
  assert.deepEqual(first.rowIds, ['r1', 'r2']);
  assert.equal(first.condition, 'score >= 2 & score <= 4');
  assert.deepEqual(filtered(first.condition), first.rowIds);
  const next = chartTarget(payload, { x0: 4, x1: 6, group: null });
  assert.deepEqual(next.rowIds, ['r3', 'r4']);
  assert.deepEqual(filtered(next.condition), next.rowIds);
});

test('a box, a summary cell, a point, and a panel', () => {
  const box = chartTarget({ kind: 'box', rows, columns: { group: column('sex') } }, { group: 'M', median: 6 });
  assert.deepEqual(box.rowIds, ['r2', 'r5']);
  assert.deepEqual(filtered(box.condition), box.rowIds);
  const all = chartTarget({ kind: 'box', rows, columns: {} }, { group: 'All observations' });
  assert.equal(all.rowIds.length, 5);
  assert.equal(all.condition, null);
  // A panel's chart is drawn from the panel's rows; its condition names the panel too.
  const panelRows = rows.filter((row) => row.site === 'B');
  const summary = chartTarget({ kind: 'summary', rows: panelRows, columns: { x: column('sex') }, facetCondition: equalsCondition(column('site'), 'B') }, { x: 'F', group: null, y: 6 });
  assert.deepEqual(summary.rowIds, ['r4']);
  assert.equal(summary.condition, 'site == "B" & sex == "F"');
  assert.deepEqual(filtered(summary.condition), summary.rowIds);
  assert.deepEqual(chartTarget({ kind: 'scatter', rows }, rows[2]), { rowIds: ['r3'], condition: null, single: true });
  assert.equal(chartTarget({ kind: 'density', rows }, { x: 1, y: 0.2 }), null);
  assert.equal(chartTarget({ kind: 'bar', rows, columns: { x: column('sex') } }, null), null);
});

test('a box of a plot with an X column and groups: the rows of its category and group', () => {
  const payload = { kind: 'box', rows, columns: { x: column('sex'), group: column('site') } };
  const target = chartTarget(payload, { x: 'F', group: 'B', median: 5 });
  assert.deepEqual(target.rowIds, ['r4']);
  assert.equal(target.condition, 'sex == "F" & site == "B"');
  assert.deepEqual(filtered(target.condition), target.rowIds);
  const byCategory = chartTarget({ kind: 'box', rows, columns: { x: column('sex') } }, { x: 'M', group: null, median: 6 });
  assert.deepEqual(byCategory.rowIds, ['r2', 'r5']);
  assert.equal(byCategory.condition, 'sex == "M"');
});
