// Data as long as a table can be: a function takes about 120,000 arguments ("Maximum call stack size exceeded").
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Plot from '@observablehq/plot';
import * as core from '@numero-uno-jpn/rstats';
import * as dumbbell from '../src/charts/types/dumbbell.js';
import { smallestUnit } from '../src/analyses/table-shared.js';
import * as waterfall from '../src/charts/types/waterfall.js';
import { applyRowFilter, compileRowExpression, MAX_DEPTH, parseRowFilter } from '../src/services/row-filter.js';
import { OPERATIONS } from '../src/services/transforms/operations.js';
import { canInsertBeside, readLongData } from '../src/services/worksheet-long.js';

const N = 200_000;
const column = (name) => ({ id: name, name, label: name, type: 'number', role: 'variable' });
const [x, y] = [column('x'), column('y')];

test('the most frequent of many different values', () => {
  const values = Array.from({ length: N }, (_, i) => (i === 5 ? null : i === 9 ? 3 : i));
  const filled = OPERATIONS.fill([{ variable: x, values }], { method: 'mode' }, { core });
  assert.equal(filled.values[5], 3);
  assert.equal(filled.filled.tied, false);
});

test('charts with a bar or a line for each row', async () => {
  const data = Array.from({ length: N }, (_, i) => ({ __rowId: i, x: i % 7, y: (i % 11) + 1 }));
  for (const [kind, options] of [[waterfall, { waterfallMeasure: 'difference', waterfallLines: true, waterfallNames: 'axis', fontSize: 12 }], [dumbbell, { dumbbellSort: 'none', dumbbellColour: 'direction', fontSize: 12 }]]) {
    const { layers } = await kind.data({ data, xVariable: x, yVariable: y, options, t: (key) => key, resultLocale: 'en' });
    assert.ok(kind.draw({ Plot, context: { width: 640 }, layers, o: options, r: 3, strokeWidth: 1, opacity: 1, ink: '#000' }).marks.length);
  }
});

test('the grid: long data are read row by row, and give what the library gives', () => {
  const grid = (data, own) => ({ options: { data }, getData: own, records: data.map((row, r) => row.map((value, c) => ({ element: { innerHTML: `<${value}>`, classList: { contains: () => r === 1 && c > 0 } } }))) });
  // As in Jspreadsheet CE 5.0.4.
  function library(highlighted, processed) {
    const width = Math.max(...this.options.data.map((row) => row.length));
    return this.options.data.flatMap((row, r) => {
      const values = Array.from({ length: width }, (_, c) => c).filter((c) => !highlighted || this.records[r][c].element.classList.contains('highlight')).map((c) => (processed ? this.records[r][c].element.innerHTML : row[c]));
      return values.length ? [values] : [];
    });
  }
  const small = [['a', 1, 2], ['b', 3, ''], ['c', 5, 6]];
  const instance = grid(small, library);
  readLongData(instance, 1);
  for (const asked of [[], [true, false], [true, true], [false, true]]) assert.deepEqual(instance.getData(...asked), library.apply(grid(small), asked));
  assert.notEqual(instance.getData()[0], small[0]); // a copy
  const long = { options: { data: Array.from({ length: N }, (_, i) => [i, 1]) }, getData: library };
  assert.throws(() => long.getData(), RangeError);
  readLongData(long);
  assert.equal(long.getData().length, N);
  assert.deepEqual([canInsertBeside(long, 0), canInsertBeside(long, N - 1), canInsertBeside(instance, 0)], [false, true, true]);
});

test('an expression too long or too deep is told of as such, up to the limit it is calculated', () => {
  const rows = [{ x: 1, y: 2 }];
  const chain = (n) => Array(n).fill('x > 5').join(' | ');
  const nested = (n) => '('.repeat(n) + 'x' + ')'.repeat(n) + ' > 0';
  const calls = (n) => 'abs('.repeat(n) + 'x' + ')'.repeat(n);
  const choices = (n) => 'ifelse(x > 5, 0, '.repeat(n) + '7' + ')'.repeat(n);
  for (const make of [chain, nested]) assert.equal(applyRowFilter(rows, [x, y], make(MAX_DEPTH - 5)).excluded, make === chain ? 1 : 0);
  for (const make of [calls, choices]) assert.equal(compileRowExpression(make(MAX_DEPTH - 5), [x, y], { rows, core }).value(rows[0]), make === calls ? 1 : 7);
  for (const make of [chain, nested, calls, choices, (n) => '!'.repeat(n) + '(x > 1)', (n) => '2^'.repeat(n) + '1']) {
    for (const n of [MAX_DEPTH + 5, 100_000]) assert.throws(() => parseRowFilter(make(n), { variables: [x, y] }), (error) => error.code === 'tooLong' && error.position >= 0);
  }
  // Side by side is not inside each other.
  assert.equal(applyRowFilter(rows, [x, y], `x %in% c(${Array(5000).fill('1').join(', ')})`).excluded, 0);
});

test('no row is left out of the parallel coordinates, and the ends of the axes are those of all rows', async () => {
  const n = 5000;
  const data = Array.from({ length: n }, (_, i) => ({ a: i === 1 ? -50 : i % 100, b: i === n - 2 ? 999 : i % 7 }));
  const { CHART_TYPES: types } = await import('../src/charts/types/index.js');
  const context = { data, columnVariables: [{ name: 'a' }, { name: 'b' }], options: { parallelRange: 'each' }, t: (key) => key, resultLocale: 'en' };
  const { layers, summary } = await types.parallel.data(context);
  assert.equal(layers.lines.length, n);
  assert.equal(new Set(layers.points.map(({ line }) => line)).size, n);
  assert.deepEqual(layers.axes.map(({ min, max }) => [min, max]), [[-50, 99], [0, 999]]);
  assert.equal(summary, '');
  const long = await types.parallel.data({ ...context, data: Array.from({ length: 50001 }, (_, i) => ({ a: i, b: i })) });
  assert.match(long.summary, /cannot be told apart/);
});

test('the unit of a table with as many groups', () => {
  assert.equal(smallestUnit(Array.from({ length: N }, (_, i) => (i === 7 ? 0 : i === 9 ? -0.25 : i + 1))), 0.25);
  assert.deepEqual([smallestUnit([0, NaN]), smallestUnit([])], [undefined, undefined]);
});
