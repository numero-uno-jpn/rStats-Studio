import { correlationName } from '../src/charts/types/correlogram.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisFigures } from '../src/analyses/registry.js';
import { completeRowNumbers, fittedRowNumbers, inputRowNumbers } from '../src/analyses/row-numbers.js';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { chartData, sharedExtent } from '../src/charts/chart-data.js';
import { columnNames } from '../src/charts/chart-names.js';
import { chartOptionSections, defaultChartOptions, normalizeChartOptions } from '../src/charts/chart-options.js';
import { chartTarget, targetFilters } from '../src/charts/chart-targets.js';
import { timeTicks } from '../src/charts/types/timeline.js';
import { createTranslator } from '../src/i18n/messages.js';
import { loadRStats } from '../src/services/rstats.js';

// Every row and value the user means is in the chart, once and in its place; what is left out is said.
const column = (name, type = 'number', more = {}) => ({ id: name, name, label: name, type, role: type === 'number' ? 'continuous' : 'nominal', ...more });
const withIds = (rows) => rows.map((row, i) => ({ __rowId: `r${i}`, ...row }));
const run = (kind, rows, columns, options = {}) => chartData({
  kind, data: withIds(rows), options: { ...defaultChartOptions(), ...options }, t: (key) => key, rt: createTranslator('en'), locale: 'en', resultLocale: 'en', ...columns,
});
// Marks record their data and options.
const Plot = new Proxy({}, { get: (_, mark) => (data, options) => ({ mark, data, options: options ?? data }) });
const marksOf = (spec, name) => spec.marks.flat(Infinity).filter((item) => item?.mark === name);

test('bars of a mean or sum: an empty cell is no 0', async () => {
  const rows = [{ g: 'a', y: 10 }, { g: 'a', y: null }, { g: 'a', y: '' }, { g: 'b', y: 4 }, { g: 'b', y: 6 }];
  const { layers } = await run('bar', rows, { xVariable: column('g', 'text'), yVariable: column('y') }, { barValue: 'mean', barSort: 'level' });
  assert.deepEqual(layers.bars.map(({ x, y, n }) => [x, y, n]), [['a', 10, 1], ['b', 5, 2]]);
});

test('a value that is not in the list of levels is drawn after the listed ones, in every type with groups', async () => {
  const g = column('g', 'text', { role: 'ordinal', levels: ['Low', 'High'] });
  const rows = [['High', 3], ['Low', 1], ['Medium', 50], ['Low', 2], ['High', 4], ['Medium', 60], ['Extra', 7], ['Extra', 8]].map(([name, y]) => ({ g: name, y, all: 'x' }));
  const expected = ['Low', 'High', 'Extra', 'Medium'];
  const summary = await run('summary', rows, { xVariable: g, yVariable: column('y'), xCategorical: true });
  assert.deepEqual(summary.layers.categories, expected);
  const bar = await run('bar', rows, { xVariable: g }, { barSort: 'level' });
  assert.deepEqual(bar.layers.order, expected);
  assert.equal(bar.layers.bars.reduce((sum, { y }) => sum + y, 0), rows.length);
  const stacked = await run('bar', rows, { xVariable: column('all', 'text'), groupVariable: g });
  assert.deepEqual(stacked.layers.groups, expected);
  const grouped = await run('summary', rows, { xVariable: column('all', 'text'), yVariable: column('y'), groupVariable: g, xCategorical: true });
  assert.deepEqual(grouped.layers.groups, expected);
  const scatter = await run('scatter', rows.map((row, i) => ({ ...row, x: i })), { xVariable: column('x'), yVariable: column('y'), groupVariable: g });
  assert.deepEqual(scatter.layers.groups, expected);
});

test('stacked bars in panels: the shared axis reaches the height of the stack', async () => {
  const rows = [...Array(6).fill({ g: 'x', h: 'p' }), ...Array(4).fill({ g: 'x', h: 'q' }), { g: 'z', h: 'p' }];
  const at = (barArrangement) => run('bar', rows, { xVariable: column('g', 'text'), groupVariable: column('h', 'text') }, { barArrangement });
  const stack = await at('stack');
  assert.equal(stack.yExtent[1], 10);
  assert.ok(sharedExtent([stack], 'yExtent')[1] >= 10);
  assert.equal(sharedExtent([stack], 'yExtent')[0], 0);
  assert.equal((await at('dodge')).yExtent[1], 6);
  const values = [...Array(6).fill({ x: 1, h: 'p' }), ...Array(4).fill({ x: 1, h: 'q' }), { x: 5, h: 'p' }, { x: 9, h: 'q' }];
  const histogram = (arrangement) => run('histogram', values, { xVariable: column('x'), groupVariable: column('h', 'text') }, { arrangement });
  assert.equal((await histogram('stack')).yExtent[1], 10);
  assert.equal((await histogram('overlay')).yExtent[1], 6);
  // Below zero, the parts are stacked downwards.
  const signed = await run('bar', [{ g: 'x', h: 'p', y: -3 }, { g: 'x', h: 'q', y: -4 }, { g: 'x', h: 'r', y: 5 }], { xVariable: column('g', 'text'), yVariable: column('y'), groupVariable: column('h', 'text') }, { barValue: 'sum', barArrangement: 'stack' });
  assert.deepEqual(signed.yExtent, [-7, 5]);
});

test('panels with a log or square-root axis: the shared range has no 0 or negative end', () => {
  const log = [{ xExtent: [1, 100], yExtent: [2, 50], xScaleType: 'log', yScaleType: 'log' }, { xExtent: [10, 10000], yExtent: [1, 5], xScaleType: 'log', yScaleType: 'log' }];
  for (const [key, low, high] of [['xExtent', 1, 10000], ['yExtent', 1, 50]]) {
    const [from, to] = sharedExtent(log, key);
    assert.ok(from > 0 && from < low && to > high, `${key} ${from} ${to}`);
  }
  assert.ok(sharedExtent([{ yExtent: [5, 5], yScaleType: 'log' }], 'yExtent')[0] > 0);
  assert.equal(sharedExtent([{ xExtent: [1, 100], xScaleType: 'sqrt' }], 'xExtent')[0], 0);
  // On its side, a chart has its values along the horizontal axis.
  assert.ok(sharedExtent([{ yExtent: [1, 100], xScaleType: 'log', yScaleType: 'linear' }], 'yExtent', true)[0] > 0);
  assert.ok(sharedExtent([{ yExtent: [1, 100], xScaleType: 'log', yScaleType: 'linear' }], 'yExtent')[0] < 0);
});

test('distributions beside a scatter plot count the points, not the outline of the region drawn over them', async () => {
  const rows = Array.from({ length: 20 }, (_, i) => ({ x: i, y: (i * 7) % 20 }));
  const { layers } = await run('scatter', rows, { xVariable: column('x'), yVariable: column('y') }, { marginal: true, ellipseLevel: '0.95' });
  for (const side of ['x', 'y']) assert.equal(layers.marginal[side].reduce((sum, cell) => sum + (cell.count ?? cell.n ?? cell.y), 0), 20, side);
});

test('points outside the range of an axis are not drawn at its edge, but counted', async () => {
  const rows = [[1.5, 1], [2.5, 2], [3.5, 3], [4.5, 80], [5.5, 5]].map(([x, y]) => ({ x, y, g: 'a' }));
  const columns = { xVariable: column('x'), yVariable: column('y') };
  const spec = async (kind, options, given = columns) => {
    const payload = await run(kind, rows, given, options);
    return chartBuilderSpec(Plot, { width: 600 }, { ...payload, options: { ...defaultChartOptions(), ...options } });
  };
  const scatter = await spec('scatter', { yMin: 0, yMax: 10, refY: 40 });
  assert.deepEqual(marksOf(scatter, 'dot')[0].data.map(({ y }) => y), [1, 2, 3, 5]);
  assert.equal(scatter.outside, 1);
  assert.equal(marksOf(scatter, 'ruleY').length, 0, 'nor a reference line');
  assert.equal((await spec('scatter', { yMin: 0, yMax: 80 })).outside, 0, 'the ends belong to the range');
  // A line has a gap there.
  for (const linePoints of [true, false]) {
    const line = await spec('line', { yMin: 0, yMax: 10, linePoints });
    const [{ data, options }] = marksOf(line, 'line');
    assert.deepEqual(data.map(options.y), [1, 2, 3, NaN, 5]);
    assert.equal(line.outside, 1);
  }
  // On its side, the values run along the horizontal axis.
  const box = await spec('box', { orientation: 'horizontal', xMin: 0, xMax: 10, boxPoints: 'all' }, { yVariable: column('y'), groupVariable: column('g', 'text') });
  assert.equal(box.outside, 1);
});

test('columns with the same label keep their own names in the chart', async () => {
  const [first, second, third] = [column('bp1', 'number', { label: 'BP' }), column('bp2', 'number', { label: 'BP' }), column('hr', 'number', { label: 'Pulse' })];
  assert.deepEqual(columnNames([first, second, third]), ['BP (bp1)', 'BP (bp2)', 'Pulse']);
  assert.deepEqual(columnNames([column('BP'), second]), ['BP', 'BP (bp2)']);
  const rows = Array.from({ length: 5 }, (_, i) => ({ bp1: 100 + i, bp2: 200 + i, day: `2024-01-0${i + 1}` }));
  const time = await run('timeline', rows, { xVariable: column('day', 'text'), columnVariables: [first, second] });
  assert.equal(time.layers.points.length, 10);
  assert.equal(new Set(time.layers.points.map(({ group }) => group)).size, 2);
  // The paired figure of a t test.
  const record = {
    section: 'ttests', options: { outcomeVariable: 'bp1', pairedVariable: 'bp2' }, inputSnapshot: { dataset: { variables: [first, second], rows: withIds(rows) } },
    result: { kind: 'test', values: { pValue: 0.01, confLevel: 0.95 }, groups: [], testInfo: { mode: 'paired' } },
  };
  const [paired] = analysisFigures(record, 'en');
  assert.equal(new Set(paired.rows.map((row) => row.__time)).size, 2);
});

test('the menu of a chart element: its condition keeps, and drops, the very rows it stands for', async () => {
  const variables = [column('g', 'text'), column('y'), column('code', 'text')];
  const rows = withIds([['a', 1, '1'], ['a', null, '01'], ['b', 3, '1'], [null, 4, '2'], ['b', null, '2'], ['a', 6, '2']].map(([g, y, code]) => ({ g, y, code })));
  const dataset = { variables, rows };
  const kept = (expression) => rows.map((row) => row.__rowId).filter((id) => expression.includes(id));
  assert.deepEqual(kept([]), []);
  const target = async (kind, columns, options, datum) => {
    const payload = await run(kind, rows, columns, options);
    return chartTarget({ kind, rows: payload.targetRows, columns: payload.targetColumns, ...payload }, datum);
  };
  const mean = await target('bar', { xVariable: variables[0], yVariable: variables[1] }, { barValue: 'mean' }, { x: 'a', group: null, y: 3.5 });
  assert.deepEqual(mean.rowIds, ['r0', 'r5'], 'the row without a value is not in the bar');
  const { keep, drop } = targetFilters(mean, dataset);
  const { buildAnalysisDataset } = await import('../src/services/data-definitions.js');
  const ids = (expression) => buildAnalysisDataset({ ...dataset, rowFilter: { expression } }).dataset.rows.map((row) => row.__rowId);
  assert.deepEqual(ids(keep), ['r0', 'r5']);
  assert.deepEqual(ids(drop), ['r1', 'r2', 'r3', 'r4'], 'rows without a group are not in the bar, so they stay');
  // No menu item where the condition does not choose these rows.
  assert.deepEqual(targetFilters({ rowIds: ['r0'], condition: 'g == "a"', columns: ['g'] }, dataset), { keep: null, drop: null });
  assert.deepEqual(targetFilters({ rowIds: ['r0'], condition: 'no such thing(', columns: ['g'] }, dataset), { keep: null, drop: null });
});

test('around a median only its own spread is offered', () => {
  const choices = (summaryStat) => chartOptionSections({ kind: 'summary' }).flatMap(({ fields }) => fields).find(({ key }) => key === 'summaryInterval').choicesFor({ summaryStat });
  assert.deepEqual(choices('median'), ['none', 'iqr']);
  assert.equal(choices('mean'), null);
  assert.equal(normalizeChartOptions({ summaryStat: 'median', summaryInterval: 'ci' }).summaryInterval, 'iqr');
  assert.equal(normalizeChartOptions({ summaryStat: 'median', summaryInterval: 'none' }).summaryInterval, 'none');
  assert.equal(normalizeChartOptions({ summaryStat: 'mean', summaryInterval: 'ci' }).summaryInterval, 'ci');
});

test('the figures of an analysis of covariance have the rows of the model', () => {
  const variables = [column('y'), column('age'), column('g', 'text')];
  const rows = withIds(Array.from({ length: 12 }, (_, i) => ({ y: i, age: i === 4 ? null : 20 + i, g: i % 2 ? 'a' : 'b' })));
  const record = {
    section: 'rs:aov', options: { generatedForms: { 'rs:aov': { values: {}, slots: { response: 'y', predictors: ['age', 'g'] } } } },
    inputSnapshot: { dataset: { variables, rows } }, result: { kind: 'generated', fn: 'aov', values: { residuals: [], fittedValues: [] } },
  };
  const figures = analysisFigures(record, 'en');
  assert.deepEqual(figures.slice(0, 2).map(({ rows: used }) => used.length), [11, 11]);
});

test('repeated measurements: a subject the model left out is not in its figure', async () => {
  const { core } = await loadRStats();
  const variables = [column('id', 'text'), column('time', 'text'), column('y')];
  const rows = withIds(['s0', 's1', 's2'].flatMap((id, i) => ['t1', 't2'].map((time, k) => ({ id, time, y: id === 's1' && k ? null : i + k }))));
  const values = { dataUsage: { nInput: 6, nUsed: 4, dropped: [{ reason: 'missing', count: 1, rows: [3] }, { reason: 'emptyGroup', count: 1, rows: [2] }] } };
  const record = {
    section: 'rs:aovEz', options: { generatedForms: { 'rs:aovEz': { values: { 'options.id': { column: 'id' }, 'options.dv': { column: 'y' }, 'options.within': { columns: ['time'] } }, slots: {} } } },
    inputSnapshot: { dataset: { variables, rows } }, result: { kind: 'generated', fn: 'aovEz', values },
  };
  const figure = analysisFigures(record, 'en').find(({ id }) => id === 'repeated');
  assert.deepEqual([...new Set(figure.rows({ core }).map(({ id }) => id))], ['s0', 's2']);
});

test('"row n" in the charts of a model is the row of the worksheet, with a row filter and empty cells', async () => {
  const { core } = await loadRStats();
  const variables = [column('x'), column('y'), column('keep', 'text')];
  // The worksheet's rows 1 and 4 are filtered out, row 6 has no x.
  const rows = withIds(Array.from({ length: 10 }, (_, i) => ({ x: i === 5 ? null : i, y: 2 * i + (i % 3), keep: [0, 3].includes(i) ? 'no' : 'yes' })));
  const record = { inputSnapshot: { dataset: { variables, rows, rowFilter: { expression: 'keep == "yes"' } } } };
  assert.deepEqual(inputRowNumbers(record), [2, 3, 5, 6, 7, 8, 9, 10]);
  const used = rows.filter((row) => row.keep === 'yes');
  const data = { x: used.map((row) => row.x ?? NaN), y: used.map((row) => row.y) };
  for (const fit of [core.lm('y ~ x', data), core.glm('y ~ x', data, { family: 'gaussian' })]) assert.deepEqual(fittedRowNumbers(record, fit), [2, 3, 5, 7, 8, 9, 10]);
  assert.deepEqual(completeRowNumbers(record, ['x', 'y'], 7), [2, 3, 5, 7, 8, 9, 10]);
  // A record without its data: only what is certain.
  assert.deepEqual(inputRowNumbers({ dataDefinitions: { totalRows: 3, excludedByFilter: 0 } }), [1, 2, 3]);
  assert.equal(inputRowNumbers({ dataDefinitions: { totalRows: 3, excludedByFilter: 1 } }), null);
  assert.deepEqual(fittedRowNumbers({}, { fittedValues: [1, 2] }), ['—', '—']);
});

test('groups written as numbers have a colour each, not a band of colours', async () => {
  const rows = Array.from({ length: 8 }, (_, i) => ({ x: i, y: i * 2, arm: i % 2 }));
  for (const kind of ['line', 'scatter']) {
    const options = { ...defaultChartOptions(), colorMode: 'group' };
    const payload = await run(kind, rows, { xVariable: column('x'), yVariable: column('y'), groupVariable: column('arm', 'integer') }, options);
    const spec = chartBuilderSpec(Plot, { width: 600 }, { ...payload, options });
    assert.equal(spec.color.type, 'categorical', kind);
    assert.deepEqual(spec.color.domain, [0, 1], kind);
  }
});

test('dates on an axis: every second one where they would run into each other', () => {
  const day = 86400000;
  const ticks = Array.from({ length: 11 }, (_, i) => new Date(Date.UTC(2024, 9, 5) + i * 2 * day));
  const labels = (width) => { const format = timeTicks('ja', false, { width, fontSize: 12 }); return ticks.map((value, i) => format(value, i, ticks)); };
  assert.ok(labels(2000).every(Boolean));
  const narrow = labels(540);
  // 54 px from one tick to the next; a label such as 10月21日 is about 52 px wide.
  assert.deepEqual(narrow.flatMap((label, i) => (label ? [i] : [])), [0, 2, 4, 6, 8, 10]);
  assert.match(narrow[0], /2024年/);
});

test('the axis of an autocorrelation chart is in the language of the results', async () => {
  const rows = Array.from({ length: 30 }, (_, i) => ({ v: Math.sin(i) }));
  const payload = await run('acf', rows, { yVariable: column('v'), xVariable: column('v'), rt: createTranslator('ja'), acfType: 'correlation', naAction: 'fail', lagMax: '' });
  assert.equal(payload.xLabel, 'ラグ');
  assert.equal(payload.yLabel, createTranslator('ja')('acfPlot'));
  const names = [['acf', 'correlation'], ['acf', 'covariance'], ['pacf', 'partial'], ['ccf', 'correlation'], ['ccf', 'covariance']].map((of) => correlationName(...of));
  assert.deepEqual(names, ['acfPlot', 'autocovariance', 'pacfPlot', 'crossCorrelation', 'crossCovariance']);
  for (const locale of ['ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR']) for (const name of names) assert.notEqual(createTranslator(locale)(name), name, `${locale}: ${name}`);
  for (const locale of ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR']) assert.notEqual(createTranslator(locale)('missingValues'), 'missingValues', locale);
});
