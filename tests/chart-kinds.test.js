import test from 'node:test';
import assert from 'node:assert/strict';
import { chartData, chartDataTable } from '../src/charts/chart-data.js';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { CHART_KINDS } from '../src/charts/chart-kinds.js';
import { columnFor } from '../src/charts/chart-columns.js';
import { chartTypeGroups } from '../src/charts/chart-types.js';
import { defaultChartOptions } from '../src/charts/chart-options.js';
import { classify } from '../src/charts/types/waterfall.js';
import { CHART_KIND_TEXTS } from '../src/i18n/chart-kinds.js';

const column = (name, type = 'number') => ({ id: name, name, label: name, type, role: type === 'number' ? 'continuous' : 'nominal' });
const run = (kind, rows, columns, options = {}) => chartData({
  kind, data: rows.map((row, __rowId) => ({ ...row, __rowId })), options: { ...defaultChartOptions(), ...options }, t: (key) => key, locale: 'en', resultLocale: 'en', ...columns,
});
const before = { xVariable: column('pre'), yVariable: column('post') };

test('every text of the chart types is there in eight languages, and every type is in the picker', () => {
  const short = Object.entries(CHART_KIND_TEXTS).filter(([, texts]) => texts.length !== 8 || texts.some((text) => !text)).map(([key]) => key);
  assert.deepEqual(short, []);
  const listed = chartTypeGroups({ search: '', label: (kind) => kind, note: () => '', groupLabel: (id) => id }).flatMap(({ methods }) => methods.map(({ id }) => id));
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
  const many = Array.from({ length: 30 }, (_, i) => ({ pre: i % 7 ? 10 + i : null, post: i % 5 ? 12 + ((i * 7) % 20) : null, g: i % 2 ? long : 'b', n: 1 }));
  const one = [{ pre: 3, post: 4, g: 'b', n: 1 }];
  const Plot = new Proxy({}, { get: () => (...args) => ({ args }) });
  for (const kind of Object.keys(CHART_KINDS)) {
    const { x, y, group } = CHART_KINDS[kind].slots;
    const columns = { xVariable: x.kind === 'any' ? column('g', 'text') : column('pre'), yVariable: y && !y.optional ? column('post') : undefined, groupVariable: group && !group.optional ? column('g', 'text') : undefined };
    for (const rows of [many, one]) {
      let payload;
      try { payload = await run(kind, rows, columns); } catch (error) {
        // Two of them need more than one value, and say so.
        assert.ok(rows === one && ['ridgeline', 'pyramid'].includes(kind), `${kind}: ${error.stack}`);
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
  assert.equal(columnFor(CHART_KINDS.waterfall.slots.y, numeric, { rows }).id, '後');
  const categories = [column('id', 'text'), column('site', 'factor')];
  assert.equal(columnFor(CHART_KINDS.ridgeline.slots.group, categories, { rows, current: 'id' }).id, 'site');
  assert.equal(columnFor(CHART_KINDS.dumbbell.slots.group, categories, { rows, current: 'site' }), undefined);
});
