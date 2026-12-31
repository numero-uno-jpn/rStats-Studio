// The faults found by reading the source (2026-12-24): each gave a wrong result, or another one than asked for, without a word.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Plot from '@observablehq/plot';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { chartData } from '../src/charts/chart-data.js';
import { defaultChartOptions } from '../src/charts/chart-options.js';
import { setValue } from '../src/charts/types/venn.js';
import { applyRowFilter, compileRowExpression, followNames } from '../src/services/row-filter.js';
import { loadRStatsArea } from '../src/services/rstats.js';
import { buildTableOne, defaultTarget } from '../src/services/table-one.js';
import { column, runAnalysis, table, words } from './helpers/run-analysis.js';

const near = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected}`);

test('row filter: texts are equal only as texts; a number and a text are compared as numbers', () => {
  const kept = (values, expression, type = 'text') => applyRowFilter(values.map((code) => ({ code })), [{ name: 'code', type }], expression).rows.map(({ code }) => code);
  const codes = ['01', '1', '1.0', '100', '1e2', '0x64'];
  assert.deepEqual(kept(codes, 'code == "01"'), ['01']);
  assert.deepEqual(kept(codes, 'code != "01"'), codes.slice(1));
  assert.deepEqual(kept(codes, 'code %in% c("1", "100")'), ['1', '100']);
  assert.deepEqual(kept(codes, 'code == 1'), ['01', '1', '1.0'], 'typed as a number');
  assert.deepEqual(kept(codes, 'code == 100'), ['100', '1e2'], 'not the hexadecimal one');
  const ids = ['12345678901234567', '12345678901234568'];
  for (const id of ids) for (const expression of [`code == "${id}"`, `code == ${id}`]) assert.deepEqual(kept(ids, expression), [id], expression);
  assert.deepEqual(kept([1, 2], 'code == "1"', 'integer'), [1], 'a column of numbers');
  assert.deepEqual(kept(['9', '10'], 'code < "10"'), ['9'], 'the order is still that of the numbers');
});

test('round() is that of R 4', () => {
  const value = (expression) => compileRowExpression(expression, []).value({});
  // R 4.5.2: round(c(0.5, 1.5, 2.5, -2.5)), round(0.15, 1), round(0.285, 2), round(2.675, 2), round(1.005, 2), round(25, -1), round(1234.5678, 2)
  for (const [x, digits, expected] of [[0.5, 0, 0], [1.5, 0, 2], [2.5, 0, 2], [0.15, 1, 0.1], [0.285, 2, 0.28], [2.675, 2, 2.67], [1.005, 2, 1], [0.29, 2, 0.29], [25, -1, 20], [1234.5678, 2, 1234.57], [0.1, 20, 0.1]]) {
    assert.equal(value(`round(${x}, ${digits})`), expected, `round(${x}, ${digits})`);
  }
  assert.equal(value('round(-2.5)'), -2);
  assert.equal(value('round(0)'), 0);
});

test('without the column A, "A-B" is not read as the column of that name', () => {
  const before = ['前', '後', '前-後'].map((name) => ({ id: name, name, type: 'number' }));
  const after = before.slice(1);
  const expression = followNames('前-後 > 0', before, after);
  assert.equal(expression, '`前`-後 > 0');
  assert.throws(() => applyRowFilter([{ 後: 1, '前-後': 5 }], after, expression), (error) => error.code === 'unknownColumn' && error.detail === '前');
  assert.equal(followNames('前 > 0', [before[0], before[1]], [before[1]]), '前 > 0', 'nothing it could be mistaken for');
});

test('cumulative incidence and control charts: a chosen column that is gone is an error', async () => {
  const data = table([column('time'), column('status', 'integer', 'nominal'), words('arm')], Array.from({ length: 24 }, (_, i) => [1 + (i * 7) % 23, i % 3, i % 2 ? 'a' : 'b']));
  const settings = { cumincTimeVariable: 'time', cumincStatusVariable: 'status', cumincCencode: '0' };
  await runAnalysis('cuminc', data, { ...settings, cumincGroupVariable: 'arm' });
  await assert.rejects(runAnalysis('cuminc', data, { ...settings, cumincGroupVariable: 'gone' }), /Group/);
  await assert.rejects(runAnalysis('cuminc', data, { ...settings, cumincStrataVariable: 'gone' }), /Stratification/);
  const quality = { qualityValueVariable: 'time', qualityChartType: 'shewhart', qualityQccType: 'xbar.one' };
  await runAnalysis('quality-control', data, quality);
  for (const key of ['qualitySubgroupVariable', 'qualityNewDataVariable']) await assert.rejects(runAnalysis('quality-control', data, { ...quality, [key]: 'gone' }), /No column is selected/, key);
});

test('Cox regression: the event value of another status column is not used', async () => {
  const rows = [[1, 1, 0, 'A'], [2, 0, 1, 'A'], [3, 1, 0, 'B'], [4, 0, 1, 'B'], [5, 1, 0, 'A'], [6, 0, 1, 'B'], [7, 1, 0, 'B'], [8, 0, 1, 'A']];
  const data = table([column('time'), column('picked', 'integer', 'nominal'), column('written', 'integer', 'nominal'), words('arm')], rows);
  const cox = (more) => runAnalysis('coxph', data, { coxTimeVariable: 'time', coxStatusVariable: 'picked', coxEventValue: '1', coxPredictorVariables: ['arm'], ...more });
  const right = await cox({ coxFormula: 'Surv(time, picked) ~ arm' });
  await assert.rejects(cox({ coxFormula: 'Surv(time, written) ~ arm' }), /another status column/);
  const same = await cox({ coxFormula: 'Surv(time, written) ~ arm', coxStatusVariable: 'written', coxEventValue: '0' });
  near(same.result.values.coefficients[0], right.result.values.coefficients[0]);
});

const [tests, descriptive, causal] = await Promise.all(['tests', 'descriptive', 'causal'].map((area) => loadRStatsArea(area)));
const LEVELS = ['low', 'mid', 'high', 'top'];
function tableRow(counts, target, grouping = {}, more = []) {
  const variables = [words('y', { role: 'ordinal', levels: LEVELS }), words('g')];
  const rows = [...counts.flatMap((line, i) => line.flatMap((n, j) => Array.from({ length: n }, () => ({ y: LEVELS[i], g: `g${j}` })))), ...more];
  const model = buildTableOne({ variables, rows }, { grouping: { column: 'g', levels: [], ...grouping }, options: { showPValue: true }, targets: [{ ...defaultTarget(variables[0], rows.map(({ y }) => y)), ...target }] }, { tests, descriptive, causal });
  return model.rows.find(({ kind }) => kind === 'categorical');
}

test('Table 1: a test that does not fit the table gives no p-value instead of that of a part', () => {
  const wide = [[5, 10, 20], [20, 10, 5], [3, 30, 2]];
  for (const [counts, chosen] of [[wide, 'cochran-armitage'], [wide.slice(0, 2), 'binom']]) {
    const { test: used, result } = tableRow(counts, { test: chosen });
    assert.equal(used, chosen);
    assert.ok(Number.isNaN(result.pValue) && result.error, chosen);
  }
  assert.ok(Number.isFinite(tableRow(wide.slice(0, 2), { test: 'cochran-armitage' }).result.pValue), 'two levels');
});

test('Table 1: a level that none of the compared groups has does not take away the p-value of the trend', () => {
  const counts = [[5, 10], [20, 10], [8, 9]];
  const plain = tableRow(counts, {});
  const withEmpty = tableRow(counts, {}, {}, [{ y: 'top', g: null }]);
  assert.equal(withEmpty.test, 'cochran-armitage');
  near(withEmpty.result.pValue, plain.result.pValue);
  // An empty level between the others keeps its place: scores 1, 3, 4.
  const between = tableRow([[5, 10], [0, 0], [20, 10], [8, 9]], {}, {}, [{ y: 'mid', g: null }]);
  near(between.result.pValue, tests.propTrendTest([5, 20, 8], [15, 30, 17], [1, 3, 4]).pValue);
});

const run = (kind, rows, columns, options = {}, more = {}) => chartData({
  kind, data: rows.map((row, __rowId) => ({ ...row, __rowId })), options: { ...defaultChartOptions(), ...options }, t: (key) => key, rt: (key) => key, locale: 'en', resultLocale: 'en', ...columns, ...more,
});

test('bars: the error bars are on the scale of the bars, at the end of their part', async () => {
  const rows = [['a', 'f', 20], ['a', 'f', 26], ['a', 'm', 10], ['a', 'm', 14]].map(([x, g, y]) => ({ x, g, y }));
  const columns = { xVariable: words('x'), yVariable: column('y'), groupVariable: words('g') };
  const bars = async (barArrangement) => (await run('bar', rows, columns, { barValue: 'mean', errorBar: 'sd', barArrangement })).layers.bars;
  const [f, m] = await bars('dodge');
  const [sf, sm] = await bars('stack');
  near(sf.upper, f.upper);
  near(sm.lower, 23 + m.lower);
  near(sm.upper, 23 + m.upper);
  const [pf, pm] = await bars('percent');
  near(pf.y, (100 * 23) / 35);
  near(pf.lower, (100 * f.lower) / 35);
  near((pm.lower + pm.upper) / 2, 100);
  near(pm.upper - pm.lower, (100 * (m.upper - m.lower)) / 35);
});

test('waterfall: the classes follow the rate, also where the differences are drawn or the value before is negative', async () => {
  const columns = { xVariable: column('pre'), yVariable: column('post') };
  const verdicts = async (rows, options) => (await run('waterfall', rows.map(([pre, post]) => ({ pre, post })), columns, options)).layers.bars.map(({ shown, verdict }) => [Math.round(shown), verdict]);
  assert.deepEqual(await verdicts([[100, 95], [100, 60], [100, 125], [0, 0]], { waterfallMeasure: 'value' }), [[25, 'Increase'], [0, 'Stable'], [-5, 'Stable'], [-40, 'Decrease']]);
  assert.deepEqual((await verdicts([[-10, -5], [-10, -20]])).map(([shown]) => shown), [50, -100]);
});

test('panels: the same sets, groups and colours in each', async () => {
  assert.equal(setValue(['No']), null);
  assert.equal(setValue(['x']), 'x');
  const all = [['Yes', 'Yes'], ['No', 'Yes'], ['No', 'No']].map(([a, b]) => ({ a, b }));
  const venn = { columnVariables: [words('a'), words('b')] };
  for (const more of [{ allData: all }, {}]) {
    const { layers } = await run('venn', all.slice(1), venn, {}, more);
    assert.deepEqual([layers.names, layers.sizes], [['a', 'b'], [0, 1]]);
  }
  const people = [['A', 10], ['B', 12], ['C', 30]].map(([g, age]) => ({ g, age }));
  const pyramid = await run('pyramid', people.slice(1), { xVariable: column('age'), groupVariable: words('g') }, { pyramidLeft: 'A', pyramidRight: 'B' }, { allData: people });
  assert.deepEqual(pyramid.layers.groups, ['A', 'B']);
  const fine = await run('pyramid', [['A', 0.3], ['B', 0.7]].map(([g, age]) => ({ g, age })), { xVariable: column('age'), groupVariable: words('g') }, { pyramidWidth: 0.1 });
  assert.deepEqual(fine.layers.cells.filter(({ n }) => n).map(({ label }) => label), ['0.3–0.4', '0.7–0.8']);

  const points = { xVariable: column('x'), yVariable: column('y'), groupVariable: words('g') };
  const payload = await run('scatter', [{ g: 'B', x: 1, y: 2 }, { g: 'B', x: 2, y: 5 }], points);
  const domain = (more) => chartBuilderSpec(Plot, { width: 600, height: 300, colors: {} }, { ...payload, options: defaultChartOptions(), ...more }).color.domain;
  assert.deepEqual(domain({}), ['B']);
  assert.deepEqual(domain({ panelGroups: ['A', 'B'] }), ['A', 'B']);
});

test('a control chart takes the same sizes for the earlier and the new period, but no other column twice', async () => {
  const variable = (id, type, role) => ({ id, name: id, type, role, excluded: false });
  const data = {
    id: 'lots', variables: [variable('lot', 'text', 'nominal'), variable('before', 'integer', 'continuous'), variable('after', 'integer', 'continuous'), variable('n', 'integer', 'continuous')],
    rows: Array.from({ length: 10 }, (_, i) => ({ __rowId: `r${i}`, lot: `L${i}`, before: 3 + (i % 4), after: 2 + (i % 5), n: 100 + i })),
  };
  const options = { qualityChartType: 'shewhart', qualityValueVariable: 'before', qualitySubgroupVariable: 'lot', qualitySizeVariable: 'n', qualityNewDataVariable: 'after', qualityNewSizeVariable: 'n' };
  for (const qualityQccType of ['p', 'np', 'u']) {
    assert.ok(await runAnalysis('quality-control', data, { ...options, qualityQccType }));
    await assert.rejects(runAnalysis('quality-control', data, { ...options, qualityQccType, qualityNewSizeVariable: 'before' }));
  }
});
