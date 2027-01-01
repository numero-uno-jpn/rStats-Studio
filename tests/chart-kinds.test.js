import test from 'node:test';
import assert from 'node:assert/strict';
import { chartData, chartDataTable } from '../src/charts/chart-data.js';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { CHART_KINDS } from '../src/charts/chart-kinds.js';
import { columnFor, columnListFor, nameColumnFor } from '../src/charts/chart-columns.js';
import { CHART_THUMBNAILS } from '../src/charts/chart-thumbnails.js';
import { CHART_TYPE_GROUPS, missingColumns } from '../src/charts/chart-types.js';
import { defaultChartOptions } from '../src/charts/chart-options.js';
import { lens, proportionalCircles, setValue } from '../src/charts/types/venn.js';
import { hasLoop } from '../src/charts/types/flows.js';
import { consortLayout, consortProblems, normalizeConsort, reasonSum, wrapped } from '../src/charts/consort.js';
import { textWidth } from '../src/charts/chart-names.js';
import { chartKindText } from '../src/i18n/chart-kinds.js';
import { createTranslator } from '../src/i18n/messages.js';
import { unitFor, unitStart } from '../src/charts/types/datecount.js';
import { equationText } from '../src/charts/types/scatter.js';
import { regionRings, silhouette } from '../src/charts/spread.js';
import { drawFrame, farSides, place, projection } from '../src/charts/projection-3d.js';
import { timeTicks, trendOf } from '../src/charts/types/timeline.js';
import { classify } from '../src/charts/types/waterfall.js';
import { CHART_KIND_TEXTS } from '../src/i18n/chart-kinds.js';

const column = (name, type = 'number') => ({ id: name, name, label: name, type, role: type === 'number' ? 'continuous' : 'nominal' });
const run = (kind, rows, columns, options = {}) => chartData({
  kind, data: rows.map((row, __rowId) => ({ ...row, __rowId })), options: { ...defaultChartOptions(), ...options }, t: (key) => key, rt: (key) => key, locale: 'en', resultLocale: 'en', ...columns,
});
const before = { xVariable: column('pre'), yVariable: column('post') };

test('every text of the chart types is there in eight languages, and every type is in the picker', () => {
  const short = Object.entries(CHART_KIND_TEXTS).filter(([, texts]) => texts.length !== 8 || texts.some((text) => !text)).map(([key]) => key);
  assert.deepEqual(short, []);
  const listed = CHART_TYPE_GROUPS.flatMap(({ kinds }) => kinds);
  assert.deepEqual(Object.keys(CHART_THUMBNAILS).sort(), [...new Set(listed)].sort());
  for (const kind of listed) assert.ok(CHART_KIND_TEXTS[`note.${kind}`], kind);
  for (const kind of Object.keys(CHART_KINDS)) {
    assert.ok(listed.includes(kind), kind);
    for (const key of [`label.${kind}`, `note.${kind}`, ...Object.values(CHART_KINDS[kind].slots).map(({ label }) => label)]) assert.ok(CHART_KIND_TEXTS[key], key);
  }
});

test('waterfall: classes at the limits as in RECIST, sorted bars, rows without a rate left out and said so', async () => {
  const options = defaultChartOptions();
  const classes = [0.2, 0.19, 0, -0.29, -0.3, -0.98, -1].map((change) => classify(change, options));
  assert.deepEqual(classes, ['progress', 'stable', 'stable', 'stable', 'response', 'response', 'complete']);
  assert.equal(classify(70 / 100 - 1, options), 'response'); // −0.30000000000000004
  assert.equal(classify(-0.3, { ...options, waterfallBoundary: 'above' }), 'stable');
  const { layers, summary } = await run('waterfall', [{ pre: 100, post: 70 }, { pre: 100, post: 130 }, { pre: 0, post: 5 }, { pre: 50, post: 0 }, { pre: null, post: 4 }], before);
  assert.deepEqual(layers.bars.map(({ shown }) => Math.round(shown)), [30, -30, -100]);
  assert.deepEqual(layers.bars.map(({ verdict }) => verdict), ['Increase', 'Decrease', 'Complete response']);
  assert.match(summary, /^1 left out/);
});

test('pareto: from the largest, the running share ends at 100 %; an amount is summed', async () => {
  const rows = [['a', 1], ['b', 5], ['b', 5], ['c', 4], [null, 9]].map(([cause, n]) => ({ cause, n }));
  const counts = (await run('pareto', rows, { xVariable: column('cause', 'text') })).layers.bars;
  assert.deepEqual(counts.map(({ x, y }) => [x, y]), [['b', 2], ['a', 1], ['c', 1]]);
  assert.equal(counts.at(-1).cumulative, 100);
  const sums = (await run('pareto', rows, { xVariable: column('cause', 'text'), yVariable: column('n') })).layers.bars;
  assert.deepEqual(sums.map(({ x, y }) => [x, y]), [['b', 10], ['c', 4], ['a', 1]]);
});

test('pyramid: every person is in one age group; the shares add to 100 %', async () => {
  const rows = Array.from({ length: 81 }, (_, age) => ({ age, sex: age % 2 ? 'M' : 'F', people: 2 }));
  const columns = { xVariable: column('age'), groupVariable: column('sex', 'text') };
  const { cells, bands, groups } = (await run('pyramid', rows, columns)).layers;
  assert.deepEqual(groups, ['F', 'M']);
  assert.equal(bands[0].label, '0–4');
  assert.equal(cells.reduce((sum, { n }) => sum + n, 0), 81);
  assert.ok(Math.abs(cells.reduce((sum, { percent }) => sum + percent, 0) - 100) < 1e-9);
  const weighted = (await run('pyramid', rows, { ...columns, yVariable: column('people') }, { pyramidFrom: 10, pyramidTo: 19, pyramidLeft: 'M' })).layers;
  assert.deepEqual(weighted.groups, ['M', 'F']);
  assert.equal(weighted.cells.reduce((sum, { n }) => sum + n, 0), 20);
  await assert.rejects(run('pyramid', rows, columns, { pyramidLeft: 'M', pyramidRight: 'M' }), /two different/);
  await assert.rejects(run('pyramid', rows.filter(({ sex }) => sex === 'M'), columns), /two groups/);
});

test('dumbbell: ordered by the difference, without the noise of decimals; ridgeline: groups without a spread are left out', async () => {
  const lines = (await run('dumbbell', [{ pre: 0.1, post: 0.3 }, { pre: 5, post: 1 }, { pre: 2, post: 2 }, { pre: 1, post: null }], before)).layers.lines;
  assert.deepEqual(lines.map(({ difference }) => difference), [0.2, 0, -4]);
  assert.deepEqual(lines.map(({ name }) => name), ['1', '3', '2']);
  const rows = [1, 2, 3, 4, 7, 7, 8].map((v, i) => ({ v, g: i < 4 ? 'a' : i < 6 ? 'same' : 'one' }));
  const { ridges } = (await run('ridgeline', rows, { xVariable: column('v'), groupVariable: column('g', 'text') })).layers;
  assert.deepEqual(ridges.map(({ group, n, mean }) => [group, n, mean]), [['a', 4, 2.5]]);
});

test('each type draws (and has its table) with missing values, one value and long names', async () => {
  const long = 'とても長い名前の施設'.repeat(6);
  const many = Array.from({ length: 30 }, (_, i) => ({ pre: i % 7 ? 10 + i : null, post: i % 5 ? 12 + ((i * 7) % 20) : null, g: i % 2 ? long : 'b', h: ['x', 'y', null][i % 3], n: 1, day: i % 9 ? `2024-02-${String(1 + (i % 28)).padStart(2, '0')}` : null }));
  const one = [{ pre: 3, post: 4, g: 'b', h: 'x', n: 1, day: '2024-02-01' }];
  const Plot = new Proxy({}, { get: () => (...args) => ({ args }) });
  for (const kind of Object.keys(CHART_KINDS)) {
    const { x, y, group, columns: list } = CHART_KINDS[kind].slots;
    const columns = { sizeVariable: kind === 'bubble' ? column('n') : undefined, columnVariables: !list ? [] : list.kind === 'numeric' ? [column('pre'), column('post'), ...(list.max === 3 ? [column('n')] : [])] : [column('g', 'text'), column('h', 'text')], xVariable: !x ? undefined : x.kind === 'time' ? column('day', 'text') : x.kind !== 'numeric' ? column('g', 'text') : column('pre'), yVariable: y && !y.optional ? column('post') : undefined, groupVariable: group && !group.optional ? column(!x || x.kind === 'numeric' ? 'g' : 'h', 'text') : undefined };
    for (const rows of [many, one]) {
      let payload;
      try { payload = await run(kind, rows, columns); } catch (error) {
        // Some need more than one value, and say so.
        assert.ok(rows === one && ['ridgeline', 'pyramid', 'contour', 'balance'].includes(kind), `${kind}: ${error.stack}`);
        continue;
      }
      const spec = chartBuilderSpec(Plot, { width: 600, height: 330, colors: {}, locale: 'en' }, { ...payload, options: defaultChartOptions() });
      assert.ok(spec.marks.length, kind);
      const table = chartDataTable(payload, 'Group');
      assert.ok(table.rows.length && table.columns.every(({ key }) => key in table.rows[0]), kind);
    }
  }
});

test('a type starts with columns whose names fit, and never groups by a column that differs in every row', () => {
  const rows = Array.from({ length: 20 }, (_, i) => ({ id: `P${i}`, site: i % 3, 前: i, 後: i + 1, 年齢: 40 + i }));
  const numeric = [column('年齢'), column('前'), column('後')];
  assert.equal(columnFor(CHART_KINDS.dumbbell.slots.x, numeric, { rows, current: '年齢' }).id, '前');
  const pairs = rows.map((row, i) => ({ ...row, sex: i % 2 }));
  assert.equal(columnFor(CHART_KINDS.balance.slots.group, [column('site'), column('sex')], { rows: pairs, current: 'site' }).id, 'sex');
  assert.equal(columnFor(CHART_KINDS.waterfall.slots.y, numeric, { rows }).id, '後');
  const categories = [column('id', 'text'), column('site', 'factor')];
  assert.equal(columnFor(CHART_KINDS.ridgeline.slots.group, categories, { rows, current: 'id' }).id, 'site');
  assert.equal(columnFor(CHART_KINDS.dumbbell.slots.group, categories, { rows, current: 'site' }), undefined);
});

test('pie: the smallest categories become one, the shares stay 100 %; an amount below zero is an error', async () => {
  const rows = ['a', 'a', 'a', 'b', 'b', 'c', 'd', null].map((g) => ({ g, n: 2 }));
  const { parts } = (await run('pie', rows, { xVariable: column('g', 'text') }, { pieMost: 3 })).layers;
  assert.deepEqual(parts.map(({ name, n }) => [name, n]), [['a', 3], ['b', 2], ['Others (2)', 2]]);
  assert.ok(Math.abs(parts.reduce((sum, { percent }) => sum + percent, 0) - 100) < 1e-9);
  await assert.rejects(run('pie', [{ g: 'a', n: -1 }], { xVariable: column('g', 'text'), yVariable: column('n') }));
});

test('treemap: every row is in one leaf; funnel: the largest stage first, whatever row comes first', async () => {
  const rows = Array.from({ length: 24 }, (_, i) => ({ a: 'xy'[i % 2], b: 'pqr'[i % 3] }));
  const { leaves } = (await run('treemap', rows, { columnVariables: [column('a', 'text'), column('b', 'text')] })).layers;
  assert.equal(leaves.length, 6);
  assert.equal(leaves.reduce((sum, { n }) => sum + n, 0), 24);
  const stages = [['treated', 30], ['screened', 120], ['eligible', 60]].map(([stage, n]) => ({ stage, n }));
  const sorted = (await run('funnel', stages, { xVariable: column('stage', 'text'), yVariable: column('n') })).layers.stages;
  assert.deepEqual(sorted.map(({ name }) => name), ['screened', 'eligible', 'treated']);
  assert.deepEqual(sorted.map(({ ofFirst, ofPrevious }) => [ofFirst, ofPrevious]), [[100, null], [50, 50], [25, 50]]);
});

test('flows: rows of the same pair are added, a loop is refused by the Sankey diagram only; alluvial keeps the total at each step', async () => {
  const rows = [['A', 'B', 3], ['A', 'B', 2], ['B', 'C', 4]].map(([from, to, n]) => ({ from, to, n }));
  const columns = { xVariable: column('from', 'text'), groupVariable: column('to', 'text'), yVariable: column('n') };
  assert.deepEqual((await run('sankey', rows, columns)).layers.flows.map(({ from, to, n }) => [from, to, n]), [['A', 'B', 5], ['B', 'C', 4]]);
  assert.equal(hasLoop([{ from: 'A', to: 'B' }, { from: 'A', to: 'C' }, { from: 'B', to: 'C' }]), false);
  const back = [...rows, { from: 'C', to: 'A', n: 1 }];
  await assert.rejects(run('sankey', back, columns), /chord diagram/);
  assert.equal((await run('chord', back, columns)).layers.flows.length, 3);
  const people = Array.from({ length: 30 }, (_, i) => ({ a: 'xy'[i % 2], b: 'pqr'[i % 3], c: 'mn'[i % 5 ? 0 : 1] }));
  const { flows } = (await run('alluvial', people, { columnVariables: ['a', 'b', 'c'].map((name) => column(name, 'text')) })).layers;
  for (const step of [1, 2]) assert.equal(flows.filter((flow) => flow.column === step).reduce((sum, { n }) => sum + n, 0), 30);
});

test('venn: the regions add to the rows, "yes" values are found, the circles follow the numbers', async () => {
  const rows = [['あり', 1], ['あり', 0], ['なし', 1], ['なし', 0], ['あり', 1], [null, 1]].map(([a, b]) => ({ a, b }));
  const { regions, sizes } = (await run('venn', rows, { columnVariables: [column('a', 'text'), column('b', 'text')] })).layers;
  assert.deepEqual(regions.map(({ region, n }) => [region, n]), [['11', 2], ['10', 1], ['01', 1], ['00', 1]]);
  assert.deepEqual(sizes, [3, 3]);
  assert.equal(setValue(['No', 'Yes'], ''), 'Yes');
  assert.equal(setValue(['No', 'Yes'], 'No'), 'No');
  const [a, b] = proportionalCircles([100, 50], () => 20);
  assert.ok(Math.abs(b.r ** 2 / a.r ** 2 - 0.5) < 1e-9);
  assert.ok(Math.abs(lens(a.r, b.r, b.x - a.x) / Math.PI - 0.2) < 1e-6);
  assert.equal(proportionalCircles([10, 0], () => 0), null);
});

test('heat map: mean, median or sum of a column, and the order by value; swimmer: events after the end are said', async () => {
  const rows = [['x', 'p', 1], ['x', 'p', 2], ['x', 'p', 9], ['y', 'p', 20]].map(([g, h, n]) => ({ g, h, n }));
  const columns = { xVariable: column('g', 'text'), groupVariable: column('h', 'text'), yVariable: column('n') };
  const value = async (options) => (await run('heatmap', rows, columns, options)).layers.cells.map((cell) => cell.value);
  assert.deepEqual(await value({}), [4, 20]);
  assert.deepEqual(await value({ heatStat: 'median' }), [2, 20]);
  assert.deepEqual(await value({ heatStat: 'sum', heatSort: 'descending' }), [20, 12]);
  const { layers, summary } = await run('swimmer', [{ t: 5, e: 7 }, { t: 9, e: 2 }, { t: null, e: 1 }], { xVariable: column('t'), columnVariables: [column('e')] });
  assert.deepEqual(layers.people.map(({ time }) => time), [9, 5]);
  assert.match(summary, /^1 events are later/);
});

test('lists of columns start with those that group the rows; two values first for the Venn diagram; names of rows are found', () => {
  const rows = Array.from({ length: 20 }, (_, i) => ({ id: `P${i}`, site: i % 3, yes: i % 2, age: i }));
  const all = [column('id', 'text'), column('site', 'factor'), column('yes', 'factor'), column('age')];
  assert.deepEqual(columnListFor(CHART_KINDS.venn.slots.columns, all.slice(0, 3), { rows }), ['yes', 'site']);
  assert.deepEqual(columnListFor(CHART_KINDS.treemap.slots.columns, all.slice(0, 3), { rows, current: ['site', 'gone'] }), ['site']);
  assert.deepEqual(columnListFor(CHART_KINDS.swimmer.slots.columns, [all[3]], { rows }), []);
  assert.equal(nameColumnFor(all, rows).id, 'id');
});

test('CONSORT: the example adds up in every design; numbers that do not are said', () => {
  const T = chartKindText('en');
  const example = normalizeConsort({}, T);
  for (const design of ['parallel', 'single', 'crossover']) assert.deepEqual(consortProblems({ ...example, design }, T), [], design);
  const [first, second] = example.arms;
  const wrong = { ...example, excluded: 29, arms: [{ ...first, lost: 90, lostReasons: '' }, { ...second, analysed: 80, notAnalysed: 6 }] };
  assert.deepEqual(consortProblems(wrong, T), [
    'Enrollment: the reasons for “Excluded” add up to 30, not 29.', 'The groups add up to 170, but 171 were randomized.',
    'Group A: “Lost to follow-up” (90) is more than “Allocated” (85).', 'Group B: “Analysed + Excluded from analysis” (86) is more than “Allocated” (85).',
  ]);
  assert.equal(reasonSum('a: 3\nb (2)'), 5);
  assert.equal(reasonSum('a: 3\nother'), null);
  const saved = normalizeConsort({ design: 'parallel', groups: 9, assessed: -4, excluded: 'x', arms: [{ allocated: 2.4 }] }, T);
  assert.deepEqual([saved.groups, saved.assessed, saved.excluded, saved.arms.length, saved.arms[0].allocated], [6, 0, 0, 6, 2]);
});

test('CONSORT: no box overlaps another and every line fits its box, in each language and design', () => {
  for (const locale of ['en', 'ja', 'de']) {
    const T = chartKindText(locale);
    for (const [design, groups] of [['parallel', 2], ['parallel', 6], ['single', 2], ['crossover', 2]]) {
      const { boxes, width, height } = consortLayout({ ...normalizeConsort({ ...normalizeConsort({}, T), groups }, T), design }, T);
      for (const [i, a] of boxes.entries()) {
        assert.ok(a.x >= 0 && a.x + a.w <= width && a.y + a.h <= height, `${locale} ${design} ${groups}`);
        for (const line of a.lines) assert.ok(textWidth(line.text, 12) <= a.w - 16, line.text);
        for (const b of boxes.slice(i + 1)) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${locale} ${design} ${groups}`);
      }
    }
  }
  assert.deepEqual(wrapped('one two three', 10, 42), ['one two', 'three']);
  assert.equal(wrapped('x'.repeat(50), 10, 60).join(''), 'x'.repeat(50));
});

test('dates: sorted, gaps kept, repeated times put together, unread dates said, times alone', async () => {
  const columns = { xVariable: column('day', 'text'), columnVariables: [column('a'), column('b')] };
  const rows = [{ day: '2024-01-03', a: 5, b: 1 }, { day: '2024-01-01', a: 1, b: 2 }, { day: '2024-01-02', a: null, b: 3 }, { day: '2024/1/3', a: 7, b: null }, { day: 'later', a: 9, b: 9 }];
  const { layers, summary } = await run('timeline', rows, columns);
  assert.deepEqual(layers.groups, ['a', 'b']);
  assert.deepEqual(layers.points.filter(({ group }) => group === 'a').map(({ x, y, n }) => [new Date(x).toISOString().slice(0, 10), y, n]), [['2024-01-01', 1, 1], ['2024-01-02', null, 0], ['2024-01-03', 6, 2]]);
  assert.match(summary, /could not be read: 1\..*mean of several values: 1\./);
  assert.equal((await run('timeline', rows, columns, { timeRepeat: 'sum', timeGaps: false })).layers.points.length, 5);
  assert.equal((await run('timeline', [{ day: '08:30', a: 1 }, { day: '21:00', a: 2 }], { ...columns, columnVariables: [column('a')] })).layers.timesOnly, true);
  await assert.rejects(run('timeline', [{ day: 'x', a: 1 }], columns), /No dates/);
});

test('dates: the trends give back a line, a parabola, growth by a rate and the means of a window', async () => {
  const DAY = 86400000;
  const start = Date.UTC(2024, 0, 1);
  const series = (f) => Array.from({ length: 21 }, (_, i) => ({ x: start + i * DAY, y: f(i) }));
  const options = { ...defaultChartOptions(), timeWindow: 3 };
  const close = (points, f) => { assert.ok(points.length > 10); for (const { x, y } of points) assert.ok(Math.abs(y - f((x - start) / DAY)) < 1e-6 * Math.max(1, Math.abs(y)), `${y}`); };
  close(await trendOf(series((d) => 3 + 2 * d), { ...options, timeTrend: 'linear' }), (d) => 3 + 2 * d);
  close(await trendOf(series((d) => 1 - d + d * d), { ...options, timeTrend: 'quadratic' }), (d) => 1 - d + d * d);
  close(await trendOf(series((d) => 5 * 1.3 ** d), { ...options, timeTrend: 'linear', timeTrendLog: true }), (d) => 5 * 1.3 ** d);
  close(await trendOf(series((d) => 3 + 2 * d), { ...options, timeTrend: 'moving' }), (d) => 3 + 2 * (d - 1));
  assert.deepEqual(await trendOf(series(() => 1).slice(0, 1), { ...options, timeTrend: 'linear' }), []);
});

test('dates: the axis says the year once, and the day under the hours', () => {
  const ticks = (...dates) => { const all = dates.map((date) => new Date(`${date}Z`)); return all.map((date, i) => timeTicks('en', false)(date, i, all)); };
  assert.deepEqual(ticks('2023-11-01T00:00', '2023-12-01T00:00', '2024-01-01T00:00'), ['Nov\n2023', 'Dec', 'Jan\n2024']);
  assert.deepEqual(ticks('2024-01-01T12:00', '2024-01-02T00:00', '2024-01-02T12:00'), ['12:00\nJan 1', '00:00\nJan 2', '12:00']);
  assert.deepEqual(ticks('2022-01-01T00:00', '2024-01-01T00:00'), ['2022', '2024']);
});

test('three dimensions: from the side, from above and turned; bars are counted in the same cells', async () => {
  const near = (actual, expected) => Object.entries(expected).forEach(([key, value]) => assert.ok(Math.abs(actual[key] - value) < 1e-12, `${key}: ${actual[key]}`));
  near(projection(0, 0)(0.3, 0.2, 0.1), { x: 0.3, y: -0.1, depth: 0.2 });
  near(projection(0, 90)(0.3, 0.2, 0.1), { x: 0.3, y: -0.2, depth: -0.1 }); // the flat chart of x and y
  near(projection(90, 0)(0.3, 0.2, 0.1), { x: -0.2, y: -0.1, depth: 0.3 });
  for (const turn of [10, 100, 190, 280]) {
    const at = projection(turn, 20);
    const far = farSides(turn);
    assert.ok(at(far.x, far.y, 0).depth > at(-far.x, -far.y, 0).depth && at(far.x, 0, 0).depth > at(-far.x, 0, 0).depth, String(turn));
  }
  assert.deepEqual([place({ min: 10, max: 20 }, 10), place({ min: 10, max: 20 }, 15), place({ min: 1, max: 1 }, 1)], [-0.5, 0, 0]);
  const rows = Array.from({ length: 40 }, (_, i) => ({ v: i % 10, g: i < 10 ? 'a' : 'b' }));
  const columns = { xVariable: column('v'), groupVariable: column('g', 'text') };
  const { layers } = await run('histogram3d', rows, columns);
  assert.deepEqual(['a', 'b'].map((g) => layers.bars.filter(({ group }) => group === g).reduce((sum, { count }) => sum + count, 0)), [10, 30]);
  const percent = (await run('histogram3d', rows, columns, { depthUnit: 'percent' })).layers.bars.filter(({ group }) => group === 'b').reduce((sum, { height }) => sum + height, 0);
  assert.ok(Math.abs(percent - 100) < 1e-9);
});

test('three dimensions: the names of the axes stay in a narrow figure', () => {
  const axis = (label, ...texts) => ({ label, min: 0, max: texts.length - 1, ticks: texts.map((text, at) => ({ at, text })) });
  for (const turn of [10, 35, 80, 145, 215, 325]) {
    const names = [];
    const box = { left: 8, right: 332, top: 34, bottom: 412 };
    drawFrame((kind, { x, 'text-anchor': anchor, 'font-weight': bold }, text) => { if (kind === 'text' && bold) names.push([Number(x) - { start: 0, middle: 0.5, end: 1 }[anchor] * textWidth(text, 12), text]); },
      { x: axis('petal length', '1', '2'), y: axis('class of the flower', 'Iris-virginica', 'Iris-versicolor'), z: axis('Count', '0', '10') }, box, { turn, tilt: 20, fontSize: 12 });
    assert.ok(names.length >= 2 && names.every(([start, text]) => start >= box.left - 0.1 && start + textWidth(text, 12) <= box.right + 0.1), `${turn}: ${JSON.stringify(names)}`);
  }
});

test('counts by date: calendar units, amounts, groups; the unit follows the length', async () => {
  const at = (text) => Date.parse(`${text}T00:00Z`);
  const starts = (day) => ['day', 'week', 'month', 'quarter', 'year'].map((unit) => [0, 1].map((step) => new Date(unitStart(at(day) + 5e7, unit, step)).toISOString().slice(0, 10)).join(' '));
  assert.deepEqual(starts('2023-12-31'), ['2023-12-31 2024-01-01', '2023-12-25 2024-01-01', '2023-12-01 2024-01-01', '2023-10-01 2024-01-01', '2023-01-01 2024-01-01']);
  assert.deepEqual(['2024-01-20', '2024-12-01', '2027-12-01', '2036-01-01', '2090-01-01'].map((end) => unitFor(at('2024-01-01'), at(end))), ['day', 'week', 'month', 'quarter', 'year']);
  const rows = [{ d: '2024-01-01', g: 'a', n: 2 }, { d: '2024-01-07', g: 'a', n: 3 }, { d: '2024-01-08', g: 'b', n: 4 }, { d: 'none', g: 'b', n: 4 }];
  const columns = { xVariable: column('d', 'text'), groupVariable: column('g', 'text') };
  const counted = await run('datecount', rows, columns, { dateUnit: 'week' });
  assert.deepEqual(counted.layers.bars.map(({ group, y }) => [group, y]), [['a', 2], ['b', 1]]);
  assert.match(counted.summary, /could not be read: 1/);
  assert.deepEqual((await run('datecount', rows, { ...columns, yVariable: column('n') }, { dateUnit: 'week' })).layers.bars.map(({ y }) => y), [5, 4]);
});

test('line: repeated x put together per group; scatter: the equation of the fitted line and names', async () => {
  const rows = [{ x: 2, y: 4, g: 'a' }, { x: 1, y: 1, g: 'a' }, { x: 1, y: 3, g: 'a' }, { x: 1, y: 9, g: 'b' }];
  const columns = { xVariable: column('x'), yVariable: column('y'), groupVariable: column('g', 'text') };
  assert.equal((await run('line', rows, columns)).layers.valid.length, 4);
  assert.deepEqual((await run('line', rows, columns, { lineRepeat: 'mean' })).layers.valid.map(({ x, y, g }) => [x, y, g]), [[1, 2, 'a'], [1, 9, 'b'], [2, 4, 'a']]);
  const { layers } = await run('scatter', [1, 2, 3, 4, 5].map((x, i) => ({ x, y: [2, 4, 5, 4, 6][i], g: `p${i}` })), { xVariable: column('x'), yVariable: column('y'), labelVariable: column('g', 'text') }, { trend: true });
  assert.equal(equationText(layers.equations[0]), 'y = 1.8 + 0.8x (R² = 0.727)');
  assert.deepEqual(layers.names, ['p0', 'p1', 'p2', 'p3', 'p4']);
});

test('the picker says which columns a type lacks', () => {
  const columns = { numeric: 2, category: 1, any: 3, time: 0 };
  assert.deepEqual(['scatter', 'pie', 'consort', 'swimmer', 'sankey', 'summary'].flatMap((kind) => missingColumns(kind, columns)), []);
  assert.deepEqual(['bubble', 'scatter3d', 'mosaic', 'timeline'].map((kind) => missingColumns(kind, columns)), [[['numeric', 3]], [['numeric', 3]], [['category', 2]], [['time', 1]]]);
});

test('scatter: Deming and Passing–Bablok lines as R mcr, the region as √(2 F) around the means', async () => {
  const [x, y] = [[1.2, 2.5, 3.1, 4.8, 5.0, 6.7, 7.9, 9.4, 10.2, 12.6, 14.1, 15.5], [1.5, 2.2, 3.6, 4.5, 5.9, 6.4, 8.8, 9.1, 11.3, 12.2, 15.0, 16.1]];
  const rows = x.map((value, i) => ({ x: value, y: y[i] }));
  const fitted = async (options) => (await run('scatter', rows, { xVariable: column('x'), yVariable: column('y') }, { trend: true, ...options }));
  const near = (actual, expected) => actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) < 1e-6, `${value} ${expected[i]}`));
  const line = async (options) => { const { equations: [{ intercept, slope }] } = (await fitted(options)).layers; return [intercept, slope]; };
  near(await line({ trendMethod: 'orthogonal' }), [0.02564164, 1.03540108]);
  near(await line({ trendMethod: 'deming', demingRatio: 2 }), [0.007159892, 1.037785820]);
  near(await line({ trendMethod: 'passing' }), [0.3913481, 1.0040241]);
  const passing = await fitted({ trendMethod: 'passing' });
  assert.equal(equationText(passing.layers.equations[0]), 'y = 0.3913 + 1.004x');
  assert.match(passing.summary, /slope 1.004 \(95% CI 0.9605 to 1.105\)/);
  await assert.rejects(run('scatter', [...rows, { x: -1, y: 1 }], { xVariable: column('x'), yVariable: column('y') }, { trend: true, trendMethod: 'passing' }), /0 or more/);
  // Every point of the outline has the same distance from the means, measured by the covariance (R: sqrt(2 * qf(.95, 2, 11))).
  const { regions } = (await fitted({ trend: false, ellipseLevel: '0.95' })).layers;
  const mean = (list) => list.reduce((a, b) => a + b) / list.length;
  const [mx, my] = [mean(x), mean(y)];
  const cov = (a, ma, b, mb) => a.reduce((sum, value, i) => sum + (value - ma) * (b[i] - mb), 0) / 11;
  const [sxx, syy, sxy] = [cov(x, mx, x, mx), cov(y, my, y, my), cov(x, mx, y, my)];
  for (const point of regions) {
    const [dx, dy] = [point.x - mx, point.y - my];
    assert.ok(Math.abs(Math.sqrt((syy * dx * dx - 2 * sxy * dx * dy + sxx * dy * dy) / (sxx * syy - sxy * sxy)) - 2.82216156769753) < 1e-6);
  }
});

test('three dimensions: the line along the points and the region; points on a line have no region', async () => {
  const rows = Array.from({ length: 20 }, (_, i) => ({ a: i, b: 2 * i, c: 3 * i, d: (i * 7) % 11, e: (i * 5) % 13 }));
  const cube = async (names) => (await run('scatter3d', rows, { columnVariables: names.map((name) => column(name)) }, { cubeLine: true, ellipseLevel: '0.95' })).layers.spreads[0];
  const straight = await cube(['a', 'b', 'c']);
  assert.deepEqual(straight.line.map((point) => point.map((value) => Math.round(value * 1e6) / 1e6 + 0)).sort((p, q) => p[0] - q[0]), [[0, 0, 0], [19, 38, 57]]);
  assert.equal(straight.region, null);
  // The outline on the screen touches the net of the surface from outside.
  const { region } = await cube(['a', 'd', 'e']);
  const across = ([x, , z]) => ({ x, y: -z });
  const widest = (points) => Math.max(...points.map(({ x }) => x));
  assert.ok(Math.abs(widest(silhouette(region, across)) - region.centre[0] - Math.hypot(...region.axes.map((axis) => axis[0]))) < 1e-9);
  assert.ok(widest(regionRings(region).flat().map(across)) <= widest(silhouette(region, across)) + 1e-9);
});

test('dates with the year last: the column tells whether the day or the month comes first, else the day does and the chart says so', async () => {
  const [us, unclear] = [['03/04/2024', '03/25/2024'], ['03/04/2024', '05/06/2024']].map((days) => days.map((day, i) => ({ day, a: i + 1 })));
  const columns = { xVariable: column('day', 'text'), columnVariables: [column('a')] };
  const days = async (rows, options) => {
    const [line, bars] = [await run('timeline', rows, columns, options), await run('datecount', rows, columns, { dateUnit: 'day', ...options })];
    const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
    assert.deepEqual(line.layers.points.map(({ x }) => iso(x)), bars.layers.bars.map(({ from }) => iso(from)));
    assert.equal(line.summary, bars.summary);
    return [line.layers.points.map(({ x }) => iso(x)), line.summary];
  };
  assert.deepEqual(await days(us), [['2024-03-04', '2024-03-25'], '']);
  const [read, said] = await days(unclear);
  assert.deepEqual(read, ['2024-04-03', '2024-06-05']);
  assert.match(said, /day\/month\/year/);
  assert.deepEqual(await days(unclear, { timeFormat: 'mdy' }), [['2024-03-04', '2024-05-06'], '']);
});

test('a correlogram of a series with missing values says what to do, in the language of the app', async () => {
  const rows = [1, 4, 2, null, 5, 3, 6, 2].map((pre, i) => ({ pre, post: (i * 3) % 7 }));
  const draw = (kind, naAction, locale = 'ja') => {
    const t = createTranslator(locale);
    return chartData({ kind, data: rows, options: defaultChartOptions(), t, rt: t, locale, resultLocale: 'en', acfType: 'correlation', naAction, ...before });
  };
  for (const kind of ['acf', 'pacf', 'ccf']) {
    await assert.rejects(draw(kind, 'fail'), { message: '選んだ列に欠損値があるため、計算できません。欠損値を除いて計算するには、「欠損値」を「ペアごとに欠損を除外」にしてください。' }, kind);
    assert.ok((await draw(kind, 'pass')).layers.bars.length, kind); // what it says to do works
  }
  const texts = CHART_KIND_TEXTS['text.missingStops'];
  assert.equal(new Set(texts).size, 8);
  assert.ok(texts.every((text) => text.includes('{setting}') && text.includes('{choice}')));
  for (const locale of ['en', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR']) await assert.rejects(draw('ccf', 'fail', locale), (error) => !/missing values in object|[{}]/.test(error.message));
  rows[3].pre = 4;
  assert.ok((await draw('ccf', 'fail')).layers.bars.length);
});
