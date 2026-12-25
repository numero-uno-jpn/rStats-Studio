// The numbers drawn by the chart builder against R 4.5.2 (stats, graphics, car, pROC, Matching, cobalt): one data set with
// missing values, ties, outliers and groups.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chartData } from '../src/charts/chart-data.js';
import { defaultChartOptions } from '../src/charts/chart-options.js';
import { regionRings } from '../src/charts/spread.js';

const { data, expected } = JSON.parse(readFileSync(new URL('./fixtures/chart-values.json', import.meta.url), 'utf8'));
const rows = data.map((row, __rowId) => ({ x: null, y: null, ...row, __rowId }));
const column = (name, type = 'number') => ({ id: name, name, label: name, type, role: type === 'number' ? 'continuous' : 'nominal' });
const [x, y, z, s] = ['x', 'y', 'z', 's'].map((name) => column(name));
const [g, h, day] = ['g', 'h', 'day'].map((name) => column(name, 'text'));
const run = async (kind, columns, options = {}, more = {}) => (await chartData({
  kind, data: rows, options: { ...defaultChartOptions(), ...options }, t: (key) => key, rt: (key) => key, locale: 'en', resultLocale: 'en', ...columns, ...more,
})).layers;

/** Numbers, or lists of them, within a share `tolerance` of their size (of 1 for smaller ones). */
function near(actual, wanted, message = '', tolerance = 1e-9) {
  const [a, b] = [[actual].flat(Infinity), [wanted].flat(Infinity)];
  assert.equal(a.length, b.length, `${message}: how many`);
  a.forEach((value, i) => assert.ok(typeof value === 'number' && Math.abs(value - b[i]) <= tolerance * Math.max(1, Math.abs(b[i])), `${message} [${i}]: ${value} ≠ ${b[i]}`));
}
const pick = (list, key) => list.map((item) => item[key]);
const of = (list, group) => list.filter((item) => item.group === group);
const groups = ['a', 'b', 'c'];

test('histogram: cells, counts and densities of hist, also by group; the normal curve on the scale of the bars', async () => {
  for (const [name, options] of Object.entries({ Sturges: {}, Scott: { breaks: 'Scott' }, FD: { breaks: 'FD' }, n20: { breaks: 'count', binCount: 20 } })) {
    const { bars } = await run('histogram', { xVariable: x }, options);
    const { breaks, counts, density } = expected.hist[name];
    near([bars[0].x0, ...pick(bars, 'x1')], breaks, name);
    near(pick(bars, 'y'), counts, name);
    near(pick(bars, 'density'), density, name);
  }
  const { bars } = await run('histogram', { xVariable: x, groupVariable: g });
  for (const group of groups) near(pick(of(bars, group), 'y'), expected.histGroups[group], group);
  const { normal } = await run('histogram', { xVariable: x }, { normalCurve: true });
  const { mean, sd } = expected.normal;
  const [n, width] = [58, 10];
  for (const point of normal) near(point.y, (n * width * Math.exp(-(((point.x - mean) / sd) ** 2) / 2)) / (sd * Math.sqrt(2 * Math.PI)), 'normal');
});

test('density and ridges: the curves of density, with its bandwidth', async () => {
  const at = [0, 99, 255, 399, 511];
  const same = (curve, wanted, message) => { near(at.map((i) => curve[i].x), wanted.x, message); near(at.map((i) => curve[i].y), wanted.y, message); };
  same((await run('density', { xVariable: x })).curve, expected.density, 'all');
  const { curve } = await run('density', { xVariable: x, groupVariable: g });
  const { ridges } = await run('ridgeline', { xVariable: x, groupVariable: g }, { bandwidth: 1.5 });
  for (const group of groups) {
    same(of(curve, group), expected.densityGroups[group], group);
    same(ridges.find((ridge) => ridge.group === group).curve, expected.ridge[group], `ridge ${group}`);
  }
});

test('empirical distribution (ecdf) and Q–Q plot (qqnorm, qqline)', async () => {
  const { steps } = await run('ecdf', { xVariable: x });
  // Equal values may have a step each: the height reached at each value counts.
  const reached = new Map(steps.filter((step) => Number.isFinite(step.x)).map((step) => [step.x, step.y]));
  near([...reached.keys()], expected.ecdf.x);
  near([...reached.values()], expected.ecdf.y);
  const { points, line } = await run('qq', { xVariable: x, groupVariable: g });
  for (const group of groups) {
    const sorted = of(points, group).sort((a, b) => a.x - b.x);
    const wanted = expected.qq[group];
    near(pick(sorted, 'x'), wanted.x, group);
    near(pick(sorted, 'y'), wanted.y, group);
    for (const end of of(line, group)) near(end.y, wanted.intercept + wanted.slope * end.x, `line ${group}`);
  }
});

test('box plot: hinges, whiskers, notches and outliers of boxplot.stats; mean and SD', async () => {
  const columns = { yVariable: y, groupVariable: g };
  const { boxes, outliers, means } = await run('box', columns, { boxMean: 'meanSd' });
  const { boxes: whole } = await run('box', columns, { whisker: 'range' });
  const five = (box) => ['lower', 'q1', 'median', 'q3', 'upper'].map((key) => box[key]);
  for (const group of groups) {
    const { stats, conf, out, mean, sd } = expected.box[group];
    const [box] = of(boxes, group);
    near(five(box), stats, group);
    near([box.notchLower, box.notchUpper], conf, group);
    near(pick(of(outliers, group), 'y').sort((a, b) => a - b), [out].flat().sort((a, b) => a - b), group);
    near([of(means, group)[0].mean, of(means, group)[0].sd], [mean, sd], group);
    near(five(of(whole, group)[0]), expected.range[group], group);
  }
});

test('means, medians and their intervals per category and group; bars; the medians of a heat map', async () => {
  const columns = { xVariable: g, yVariable: y, groupVariable: h };
  const check = async (kind, options, wanted, list = 'cells') => {
    const cells = (await run(kind, columns, options))[list];
    assert.equal(cells.length, 6);
    for (const cell of cells) wanted(cell, expected.summary[`${cell.x}:${cell.group}`], JSON.stringify([kind, options, cell.x, cell.group]));
  };
  const ends = ({ lower, upper }) => [lower, upper];
  const around = (value, half) => [value - half, value + half];
  await check('summary', {}, (cell, r, at) => near([cell.y, cell.n, ...ends(cell)], [r.mean, r.n, ...r.ci], at));
  await check('summary', { ciLevel: '0.99' }, (cell, r, at) => near(ends(cell), r.ci99, at));
  await check('summary', { summaryInterval: 'sd' }, (cell, r, at) => near(ends(cell), around(r.mean, r.sd), at));
  await check('summary', { summaryInterval: 'se' }, (cell, r, at) => near(ends(cell), around(r.mean, r.se), at));
  await check('summary', { summaryStat: 'median', summaryInterval: 'iqr' }, (cell, r, at) => near([cell.y, ...ends(cell)], [r.median, ...r.iqr], at));
  await check('bar', { barValue: 'mean', errorBar: 'ci' }, (cell, r, at) => near([cell.y, ...ends(cell)], [r.mean, ...r.ci], at), 'bars');
  await check('bar', { barValue: 'sum' }, (cell, r, at) => near(cell.y, r.sum, at), 'bars');
  await check('heatmap', { heatStat: 'median' }, (cell, r, at) => near(cell.value, r.median, at));
});

test('scatter plot: the line with its confidence and prediction bands (lm, predict), lowess, the ellipse of car', async () => {
  const columns = { xVariable: x, yVariable: y };
  const same = ({ equations, bands }, wanted, group, message) => {
    const { intercept, slope, r2 } = equations.find((item) => item.group === (group ?? ''));
    near([intercept, slope, r2], [...wanted.coef, wanted.r2], message);
    const band = group ? of(bands, group) : bands;
    [band[0], band.at(-1)].forEach((point, i) => {
      near([point.x, point.fit, point.confLower, point.confUpper], [wanted.x[i], ...wanted.conf[i]], message);
      near([point.predLower, point.predUpper], wanted.pred[i].slice(1), message);
    });
  };
  const all = await run('scatter', columns, { trend: true, smooth: true });
  same(all, expected.fit, null, 'all');
  near(pick(all.smooth, 'x'), expected.lowess.x);
  near(pick(all.smooth, 'y'), expected.lowess.y);
  const byGroup = await run('scatter', { ...columns, groupVariable: g }, { trend: true, smooth: true, smoothSpan: 0.4 });
  for (const group of groups) {
    same(byGroup, expected.fitGroups[group], group, group);
    near(pick(of(byGroup.smooth, group), 'y'), expected.lowessGroups[group].y, group);
  }
  for (const { level, x: across, y: up } of expected.ellipse) {
    const { regions } = await run('scatter', columns, { ellipseLevel: level });
    const reach = (key) => [Math.min(...pick(regions, key)), Math.max(...pick(regions, key))];
    // Both outlines are polygons: this one has 72 corners.
    const width = across[1] - across[0];
    near([...reach('x'), ...reach('y')].map((value) => value / width), [...across, ...up].map((value) => value / width), level, 2e-3);
  }
});

test('dates: trends over days of unequal distance (lm, lowess, moving mean), also on the log scale; rows per month and week', async () => {
  const columns = { xVariable: day, columnVariables: [y] };
  for (const [name, options] of Object.entries({
    linear: { timeTrend: 'linear' }, quadratic: { timeTrend: 'quadratic' }, log: { timeTrend: 'linear', timeTrendLog: true },
    smooth: { timeTrend: 'smooth' }, smoothLog: { timeTrend: 'smooth', timeTrendLog: true }, moving: { timeTrend: 'moving' },
  })) near(pick((await run('timeline', columns, options)).trends, 'y'), expected.time[name], name);
  for (const unit of ['month', 'week']) {
    const { bars } = await run('datecount', { xVariable: day }, { dateUnit: unit });
    assert.deepEqual(bars.map(({ from, y: n }) => [new Date(from).toISOString().slice(0, 10), n]), Object.entries(expected[`${unit}s`]), unit);
  }
});

test('correlograms: acf, pacf and ccf with their limits, with missing values too', async () => {
  const check = async (kind, columns, more, wanted) => {
    const { bars, band } = await run(kind, columns, {}, { acfType: 'correlation', naAction: 'pass', ...more });
    near(pick(bars, 'lag'), wanted.lag, kind);
    near(pick(bars, 'acf'), wanted.acf, kind);
    return [band[0].lower, band[0].upper, wanted.limit];
  };
  for (const [kind, columns, wanted] of [['acf', { xVariable: z }, expected.acf], ['acf', { xVariable: y }, expected.acfMissing], ['pacf', { xVariable: z }, expected.pacf], ['ccf', { xVariable: z, yVariable: s }, expected.ccf]]) {
    const [lower, upper, limit] = await check(kind, columns, {}, wanted);
    near([lower, upper], [-limit, limit], `${kind} limits`);
  }
  await check('ccf', { xVariable: z, yVariable: s }, { acfType: 'covariance', lagMax: 5 }, expected.ccov);
});

test('ROC curve: the corners and the best cut-off of pROC', async () => {
  const { curve, best } = await run('roc', { xVariable: s, yVariable: x }, {}, { responseLevels: ['0', '1'], positiveLevel: '1', rocDirection: 'higher' });
  const corners = (points) => points.map((point) => point.map((value) => value.toFixed(9)).join()).sort();
  assert.deepEqual(corners(curve.map((point) => [point.x, point.y])), corners(expected.roc.fpr.map((fpr, i) => [fpr, expected.roc.tpr[i]])));
  near([best[0].x, best[0].y], expected.roc.best);
});

test('three dimensions: the line along the first principal component (prcomp) and how far the region reaches', async () => {
  const { spreads: [{ line, region }] } = await run('scatter3d', { columnVariables: [x, y, z] }, { cubeLine: true, ellipseLevel: '0.95' });
  near([...line].sort((a, b) => a[0] - b[0]), expected.line3);
  const { centre, half } = expected.reach3;
  near(region.centre, centre);
  near(centre.map((_, i) => Math.hypot(...region.axes.map((axis) => axis[i]))), half);
  assert.ok(regionRings(region).flat().every((point) => point.every((value, i) => Math.abs(value - centre[i]) <= half[i] * (1 + 1e-9))));
});

test('balance: differences before and after matching on the propensity score, as Matching and cobalt', async () => {
  const columns = { groupVariable: s, columnVariables: [x, y, z, g] };
  for (const [balanceEstimand, balanceMatches, balanceCaliper] of [['ATT', 1, 0.2], ['ATC', 2, 0.5], ['ATE', 1, 0]]) {
    const { rows: found, groups: [before, after] } = await run('balance', columns, { balanceEstimand, balanceMatches, balanceCaliper });
    const wanted = expected.balance[balanceEstimand];
    near(pick(of(found, before), 'x'), wanted.un, `${balanceEstimand} before`, 1e-7);
    near(pick(of(found, after), 'x'), wanted.adj, `${balanceEstimand} after`, 1e-7);
  }
});
