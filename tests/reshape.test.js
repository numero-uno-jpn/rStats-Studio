import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '@numero-uno-jpn/rstats';
import { RESHAPE_TEXTS } from '../src/i18n/data-reshape.js';
import { joined, repeatedRows, rowsWithMissing, toLong, toSummary, toWide, withoutColumns, withoutRows } from '../src/services/transforms/reshape.js';

// The expected values are those of R 4.5.2: tidyr::pivot_longer, pivot_wider, aggregate, quantile, merge.
function table(columns, extra = {}, name = 'data') {
  const names = Object.keys(columns);
  return {
    id: 'original', name, revision: 3,
    variables: names.map((column) => ({ id: column, name: column, type: columns[column].every((value) => value === null || typeof value === 'number') ? 'integer' : 'text', role: 'nominal', ...extra[column] })),
    rows: columns[names[0]].map((_, i) => ({ __rowId: 'r' + i, ...Object.fromEntries(names.map((column) => [column, columns[column][i]])) })),
  };
}
const columnsOf = (dataset) => Object.fromEntries(dataset.variables.map(({ name }) => [name, dataset.rows.map((row) => row[name])]));
const ids = (set) => [...set];

test('rows: missing values, repeated rows; the remaining rows are the same ones', () => {
  const data = table({ id: ['a', 'b', 'a', 'a '], x: [1, null, 1, 1], y: [null, null, 2, -99] }, { y: { missingCodes: [-99] } });
  assert.deepEqual(ids(rowsWithMissing(data, ['x', 'y'])), ['r0', 'r1', 'r3']);
  assert.deepEqual(ids(rowsWithMissing(data, ['x', 'y'], 'all')), ['r1']);
  assert.deepEqual(ids(rowsWithMissing(data, [])), []);
  assert.deepEqual(ids(repeatedRows(data, ['id', 'x'])), ['r2', 'r3']);
  const { dataset } = withoutRows(data, repeatedRows(data, ['id', 'x']));
  assert.equal(dataset.id, 'original');
  assert.equal(dataset.rows[1], data.rows[1]);
  assert.equal(data.rows.length, 4);
});

test('columns left out, with what was kept about their cells', () => {
  const data = table({ a: [1], b: [2], c: [3] });
  data.rows[0].__importMeta = { a: { missingTag: 'x' }, b: { missingTag: 'y' } };
  const { dataset } = withoutColumns(data, ['a', 'c']);
  assert.deepEqual(columnsOf(dataset), { b: [2] });
  assert.deepEqual(dataset.rows[0], { __rowId: 'r0', b: 2, __importMeta: { b: { missingTag: 'y' } } });
});

test('wide to long', () => {
  const data = table({ id: ['s1', 's2'], sex: ['F', 'M'], before: [5, 4], after: [6, null] });
  const long = (params) => toLong(data, { values: ['before', 'after'], ids: ['id'], namesTo: 'time', valuesTo: 'score', ...params }, core).dataset;
  assert.deepEqual(columnsOf(long({})), { id: ['s1', 's1', 's2', 's2'], sex: ['F', 'F', 'M', 'M'], time: ['before', 'after', 'before', 'after'], score: [5, 6, 4, null] });
  assert.deepEqual(columnsOf(long({ others: false, dropMissing: true })), { id: ['s1', 's1', 's2'], time: ['before', 'after', 'before'], score: [5, 6, 4] });
  // Without a column for the person, the rows are numbered; the order of the columns is the order of the categories.
  const numbered = long({ ids: [], valuesTo: 'sex' });
  assert.deepEqual(numbered.variables.map(({ name }) => name), ['ID', 'id', 'sex', 'time', 'sex_2']);
  assert.deepEqual(numbered.rows.map((row) => row.ID), [1, 1, 2, 2]);
  assert.deepEqual(numbered.variables[3].levels, ['before', 'after']);
  assert.notEqual(numbered.id, 'original');
  // Words among the numbers.
  assert.deepEqual(columnsOf(toLong(data, { values: ['sex', 'before'], others: false, ids: ['id'], namesTo: 'n', valuesTo: 'v' }, core).dataset).v, ['F', '5', 'M', '4']);
});

test('long to wide: order of the categories, columns that go along, several values in a cell', () => {
  const data = table({ id: ['s1', 's1', 's2', null], sex: ['F', null, 'M', 'M'], day: [1, 2, 3, 4], time: ['after', 'before', 'before', 'after'], score: [6, 5, 4, 9] }, { time: { levels: ['before', 'after'] } });
  const params = { ids: ['id'], names: ['time'], values: ['score'] };
  const wide = toWide(data, params, core);
  assert.deepEqual(columnsOf(wide.dataset), { id: ['s1', 's2'], sex: ['F', 'M'], before: [5, 4], after: [6, null] });
  assert.deepEqual([wide.skipped, wide.lost, wide.kept, wide.duplicates.count], [1, ['day'], ['sex'], 0]);
  assert.deepEqual(toWide(data, { ...params, values: ['score', 'day'], prefix: true }, core).dataset.variables.map(({ name }) => name), ['id', 'sex', 'score_time_before', 'score_time_after', 'day_time_before', 'day_time_after']);
  const twice = table({ id: [1, 1, 1], time: ['a', 'a', 'b'], score: [1, 4, 9] });
  const refused = toWide(twice, params, core);
  assert.equal(refused.dataset, null);
  assert.deepEqual(refused.duplicates, { count: 1, example: '1, a' });
  const cell = (rule) => toWide(twice, { ...params, rule }, core).dataset.rows[0].a;
  assert.deepEqual(['mean', 'median', 'min', 'max', 'sum', 'first', 'last', 'concat'].map(cell), [2.5, 2.5, 1, 4, 5, 1, 4, '1, 4']);
  // There and back.
  const back = toLong(wide.dataset, { values: wide.dataset.variables.slice(2).map(({ id }) => id), ids: [wide.dataset.variables[0].id], namesTo: 'time', valuesTo: 'score', dropMissing: true }, core).dataset;
  assert.deepEqual(columnsOf(back), { id: ['s1', 's1', 's2'], sex: ['F', 'F', 'M'], time: ['before', 'after', 'before'], score: [5, 6, 4] });
});

test('a summary for each group', () => {
  const data = table({ g: ['b', 'a', 'b', 'a', null, 'b'], h: ['x', 'x', 'x', 'y', 'x', 'x'], v: [1, 2, 4, null, 8, 9] });
  const made = toSummary(data, { groups: ['g', 'h'], values: ['v'], stats: ['n', 'mean', 'sd', 'median', 'q1', 'q3', 'min', 'max', 'sum'], statNames: { mean: 'M' } }, core);
  const result = columnsOf(made.dataset);
  assert.equal(made.skipped, 1);
  assert.deepEqual([result.g, result.h, result.n, result.v_n], [['a', 'a', 'b'], ['x', 'y', 'x'], [1, 1, 3], [1, 0, 3]]);
  assert.deepEqual([result.v_median, result.v_q1, result.v_q3, result.v_min, result.v_max, result.v_sum], [[2, null, 4], [2, null, 2.5], [2, null, 6.5], [2, null, 1], [2, null, 9], [2, null, 14]]);
  assert.ok(Math.abs(result.v_M[2] - 14 / 3) < 1e-12 && Math.abs(result.v_sd[2] - 4.041451884327381) < 1e-12);
  assert.equal(result.v_sd[0], null);
  assert.deepEqual(columnsOf(toSummary(data, { groups: ['g'] }, core).dataset), { g: ['a', 'b'], n: [2, 3] });
});

test('a sum too large to be written is missing in a summary', () => {
  const data = { id: 'd', name: 'd', revision: 1,
    variables: [{ id: 'g', name: 'g', label: 'g', type: 'text', role: 'nominal' }, { id: 'x', name: 'x', label: 'x', type: 'number', role: 'continuous' }],
    rows: [['a', 1e308], ['a', 1.5e308], ['b', 1], ['b', 2]].map(([g, x], i) => ({ __rowId: 'r' + i, g, x })) };
  const { dataset } = toSummary(data, { groups: ['g'], values: ['x'], stats: ['n', 'sum'], countName: 'n', statNames: {}, name: 's' }, core);
  assert.deepEqual(dataset.rows.map(({ x_sum: sum }) => sum), [null, 3]);
});

test('joining another file: partners, rows without one, missing and repeated keys', () => {
  const data = table({ id: [3, 1, 2, null], v: [10, 20, 30, 40] });
  const other = table({ no: ['1', '2', '2', '4', null], v: [0.5, 1.5, 2.5, 3.5, 9] });
  const join = (keep) => joined(data, other, { keys: [['id', 'no']], keep }, core);
  const left = join('left');
  assert.deepEqual(columnsOf(left.dataset), { id: [3, 1, 2, 2, null], v: [10, 20, 30, 30, 40], v_2: [null, 0.5, 1.5, 2.5, null] });
  assert.deepEqual([left.matched, left.unmatched, left.extra, left.repeated, left.added], [2, { count: 2, examples: ['3', '—'] }, { count: 2, examples: ['4', '—'] }, 1, 1]);
  assert.deepEqual(columnsOf(join('both').dataset), { id: [1, 2, 2], v: [20, 30, 30], v_2: [0.5, 1.5, 2.5] });
  assert.deepEqual(columnsOf(join('all').dataset), { id: ['3', '1', '2', '2', null, '4', null], v: [10, 20, 30, 30, 40, null, null], v_2: [null, 0.5, 1.5, 2.5, null, 3.5, 9] });
  assert.equal(new Set(left.dataset.variables.map(({ id }) => id)).size, 3);
});

test('every text is in eight languages, with the same places to fill', () => {
  const places = (text) => [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name).sort().join();
  for (const [key, texts] of Object.entries(RESHAPE_TEXTS)) {
    assert.equal(texts.length, 8, key);
    for (const text of texts) { assert.ok(text.trim(), key); assert.equal(places(text), places(texts[0]), key); }
  }
});

test('columns called by numbers, or like those that Studio makes, keep their order and their values', () => {
  const data = table({ row: ['p', 'q'], 2021: [1, 2], 2020: [3, 4], 'kg (a)': [5, 6], 'kg [a]': [7, 8] });
  const long = columnsOf(toLong(data, { values: ['2021', '2020', 'kg (a)', 'kg [a]'], ids: ['row'], namesTo: 'name', valuesTo: 'value' }, core).dataset);
  // The columns of an object that are numbers come first in it, in the order of their size.
  assert.deepEqual(long.row, ['p', 'p', 'p', 'p', 'q', 'q', 'q', 'q']);
  assert.deepEqual(Object.fromEntries(long.name.slice(0, 4).map((name, i) => [name, long.value[i]])), { 2021: 1, 2020: 3, 'kg (a)': 5, 'kg [a]': 7 });
  const summary = columnsOf(toSummary(data, { groups: ['row'], values: ['2020', 'kg (a)', 'kg [a]'], stats: ['mean'], statNames: { mean: 'mean' }, countName: 'n' }, core).dataset);
  assert.deepEqual([summary['2020_mean'], summary['kg (a)_mean'], summary['kg [a]_mean'], summary.n], [[3, 4], [5, 6], [7, 8], [1, 1]]);
});
