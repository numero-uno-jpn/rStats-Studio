import test from 'node:test';
import assert from 'node:assert/strict';
import * as tests from '@numero-uno-jpn/rstats/tests';
import * as causal from '@numero-uno-jpn/rstats/causal';
import * as plot from '@numero-uno-jpn/rstats/plot';
import * as descriptive from '@numero-uno-jpn/rstats/descriptive';
import * as distributions from '@numero-uno-jpn/rstats/distributions';
import { cellJob, gridJobs, layGrid, packPoints, PAIRS_GRID_MAX, pairsGrid, variableKind } from '../src/services/pairs-grid.js';

const rs = { tests, causal, plot, descriptive, distributions };
const variables = [
  { id: 'a', name: 'age', type: 'number', role: 'continuous' },
  { id: 'w', name: 'weight', type: 'number', role: 'continuous' },
  { id: 'g', name: 'arm', type: 'string', role: 'nominal' },
  { id: 's', name: 'stage', type: 'string', role: 'ordinal', levels: ['I', 'II', 'III'] },
  { id: 'c', name: 'count', type: 'integer', role: 'ordinal' },
];
const age = [41, 55, 63, 38, 70, 52, 47, 66, 59, 44, 61, 50];
const weight = [62, 71, 80, 58, null, 69, 66, 84, 77, 60, 79, 68];
const arm = ['A', 'B', 'A', 'B', 'A', 'B', 'A', 'B', 'A', 'B', 'A', 'B'];
const stage = ['I', 'II', 'III', 'I', 'II', 'III', 'I', 'II', 'III', 'I', 'II', null];
const rows = age.map((value, i) => ({ age: value, weight: weight[i], arm: arm[i], stage: stage[i], count: i % 3 }));
const dataset = { variables, rows };
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} vs ${b}`);
const complete = (fields) => rows.filter((row) => fields.every((field) => row[field] !== null && row[field] !== undefined));

test('kinds as the overview cards: a continuous number is numeric, the rest categorical', () => {
  assert.deepEqual(variables.map(variableKind), ['numeric', 'numeric', 'categorical', 'categorical', 'categorical']);
});

test('layout: figures below the diagonal, numbers above, distributions on it', () => {
  const grid = pairsGrid(dataset, ['a', 'w', 'g'], rs);
  assert.deepEqual(grid.cells.map((row) => row.map((cell) => cell.place)), [
    ['diagonal', 'numbers', 'numbers'],
    ['figure', 'diagonal', 'numbers'],
    ['figure', 'figure', 'diagonal'],
  ]);
  assert.deepEqual([grid.cells[1][0].kind, grid.cells[2][0].kind, grid.cells[0][0].kind, grid.cells[2][2].kind], ['scatter', 'box', 'histogram', 'bars']);
  // Below the diagonal the column's variable is across: age (x) by weight (y).
  assert.equal(grid.cells[1][0].x.id, 'a');
  assert.equal(grid.cells[1][0].y.id, 'w');
});

test('numeric × numeric: Pearson r and p of the complete pairs', () => {
  const grid = pairsGrid(dataset, ['a', 'w'], rs);
  const used = complete(['age', 'weight']);
  const expected = tests.corTest(used.map((row) => row.age), used.map((row) => row.weight), { method: 'pearson' });
  const cell = grid.cells[0][1];
  assert.equal(cell.n, 11);
  close(cell.r, Array.isArray(expected.estimate) ? expected.estimate[0] : expected.estimate);
  close(cell.p, expected.pValue);
  assert.equal(grid.cells[1][0].points.length, 11);
});

test('numeric × categorical: SMD and Welch t for two groups, the mean of the pairs and Welch ANOVA for three', () => {
  const two = pairsGrid(dataset, ['a', 'g'], rs).cells[0][1];
  const a = rows.filter((row) => row.arm === 'A').map((row) => row.age);
  const b = rows.filter((row) => row.arm === 'B').map((row) => row.age);
  close(two.p, tests.tTest(a, b).pValue);
  close(two.smd, causal.tableOneSmd([...a, ...b], [...a.map(() => 0), ...b.map(() => 1)]));
  assert.equal(two.test, 'welch-t');

  const three = pairsGrid(dataset, ['s', 'a'], rs);
  const groups = ['I', 'II', 'III'].map((level) => rows.filter((row) => row.stage === level).map((row) => row.age));
  close(three.cells[0][1].p, tests.onewayTest(groups).pValue);
  const pair = (x, y) => causal.tableOneSmd([...x, ...y], [...x.map(() => 0), ...y.map(() => 1)]);
  close(three.cells[0][1].smd, (pair(groups[0], groups[1]) + pair(groups[0], groups[2]) + pair(groups[1], groups[2])) / 3);
  // The categorical variable is across (column 0), so the boxes stand upright, in the variable's level order.
  const box = three.cells[1][0];
  assert.equal(box.horizontal, false);
  assert.deepEqual(box.levels, ['I', 'II', 'III']);
  assert.equal(box.boxes.length, 3);
  // With the numeric variable across, the boxes lie down.
  assert.equal(pairsGrid(dataset, ['a', 's'], rs).cells[1][0].horizontal, true);
});

test('categorical × categorical: the counts and the chi-squared p', () => {
  const grid = pairsGrid(dataset, ['g', 's'], rs);
  const used = complete(['arm', 'stage']);
  const table = ['I', 'II', 'III'].map((s) => ['A', 'B'].map((g) => used.filter((row) => row.arm === g && row.stage === s).length));
  close(grid.cells[0][1].p, tests.chisqTest(table, { correct: false }).pValue);
  assert.deepEqual(grid.cells[1][0].xLevels, ['A', 'B']);
  assert.deepEqual(grid.cells[1][0].yLevels, ['I', 'II', 'III']);
  assert.equal(grid.cells[1][0].cells.reduce((sum, cell) => sum + cell.n, 0), used.length);
});

test('failures are reported, and at most six variables', () => {
  const one = { variables, rows: rows.map((row) => ({ ...row, arm: 'A' })) };
  const cell = pairsGrid(one, ['a', 'g'], rs).cells[0][1];
  assert.ok(cell.error);
  assert.ok(Number.isNaN(cell.p));
  const many = Array.from({ length: PAIRS_GRID_MAX + 2 }, (_, i) => ({ id: 'v' + i, name: 'v' + i, type: 'number', role: 'continuous' }));
  const big = { variables: many, rows: Array.from({ length: 10 }, (_, r) => Object.fromEntries(many.map((v, i) => [v.name, r * (i + 1) + (r % 3)]))) };
  assert.equal(pairsGrid(big, many.map((v) => v.id), rs).variables.length, PAIRS_GRID_MAX);
});

test('the words of the pairs grid exist in every UI language, with the same placeholders', async () => {
  const { pairsGridMessages } = await import('../src/i18n/pairs-grid.js');
  const { supportedLocales } = await import('../src/i18n/messages.js');
  const keys = Object.keys(pairsGridMessages.en).sort();
  const placeholders = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
  for (const { code } of supportedLocales) {
    assert.deepEqual(Object.keys(pairsGridMessages[code] ?? {}).sort(), keys, code);
    for (const key of keys) assert.deepEqual(placeholders(pairsGridMessages[code][key]), placeholders(pairsGridMessages.en[key]), `${code} ${key}`);
  }
});

test('settings: the correlation method, the fit and its band, the smoothing curve', async () => {
  const used = complete(['age', 'weight']);
  const x = used.map((row) => row.age);
  const y = used.map((row) => row.weight);
  for (const method of ['spearman', 'kendall']) {
    const cell = pairsGrid(dataset, ['a', 'w'], rs, { method }).cells[0][1];
    close(cell.p, tests.corTest(x, y, { method }).pValue);
    assert.equal(cell.test, method);
  }
  const figure = pairsGrid(dataset, ['a', 'w'], rs, { trend: true, smooth: true, smoothSpan: 0.5 }).cells[1][0];
  const min = Math.min(...x);
  const max = Math.max(...x);
  const band = plot.predictionBandData(tests.lm(x, y), Array.from({ length: 60 }, (_, i) => min + ((max - min) * i) / 59)).layers.band;
  assert.deepEqual(figure.band, band);
  const smooth = descriptive.lowess(x, y, { f: 0.5 });
  assert.deepEqual(figure.smooth.map((point) => point.y), smooth.y);
  assert.equal(pairsGrid(dataset, ['a', 'w'], rs).cells[1][0].band, undefined);
});

test('settings: box points and means, whiskers to the extremes, histogram bins and curves, heatmap shares', async () => {
  const box = pairsGrid(dataset, ['g', 'a'], rs, { boxPoints: 'all', boxMean: 'mean', whisker: 'range' }).cells[1][0];
  assert.equal(box.points.length, rows.length);
  close(box.means.find((m) => m.group === 'A').y, descriptive.mean(rows.filter((row) => row.arm === 'A').map((row) => row.age)));
  const a = rows.filter((row) => row.arm === 'A').map((row) => row.age);
  assert.equal(box.boxes.find((item) => item.group === 'A').lower, Math.min(...a));
  const histogram = pairsGrid(dataset, ['a', 'w'], rs, { breaks: 'Scott', normalCurve: true, densityCurve: true }).cells[0][0];
  assert.equal(histogram.bars.length, plot.histPlotData(age, { breaks: 'Scott' }).layers.bars.length);
  assert.equal(histogram.normal.length, 61);
  // The normal curve with the sample's mean and SD, on the counts' scale (n × the cell width).
  const bars = histogram.bars;
  const width = (bars[bars.length - 1].x1 - bars[0].x0) / bars.length;
  const point = histogram.normal[30];
  close(point.y, distributions.dnorm(point.x, { mean: descriptive.mean(age), sd: descriptive.sd(age) }) * age.length * width);
  assert.ok(histogram.density.length > 0);
  const heat = pairsGrid(dataset, ['g', 's'], rs).cells[1][0];
  close(heat.cells.reduce((sum, cell) => sum + cell.share, 0), 1);
  assert.deepEqual(pairsGrid(dataset, ['a', 'w', 'g', 's'], rs).kinds.sort(), ['bars', 'box', 'heatmap', 'histogram', 'scatter']);
});

test('the settings are normalized and only those of present kinds are offered', async () => {
  const { defaultPairsOptions, normalizePairsOptions, pairsOptionSections } = await import('../src/charts/pairs-options.js');
  assert.equal(defaultPairsOptions().method, 'pearson');
  assert.deepEqual(normalizePairsOptions({ method: 'nonsense', cellSize: 999, trend: 'yes', boxPoints: 'all' }), { ...defaultPairsOptions(), boxPoints: 'all' });
  const keys = (kinds, options) => pairsOptionSections({ kinds }, { ...defaultPairsOptions(), ...options }).flatMap((section) => section.fields.map((field) => field.key));
  assert.ok(!keys(['histogram']).includes('trend'));
  assert.ok(keys(['scatter']).includes('trend'));
  assert.ok(!keys(['scatter']).includes('band'));
  assert.ok(keys(['scatter'], { trend: true }).includes('band'));
});

test('a setting asks only for the cells it changes, and a cell not there yet says so', () => {
  const [a, w, g] = variables;
  const settings = { method: 'pearson', trend: false, smooth: false, smoothSpan: 0.65, whisker: 'iqr', boxPoints: 'outliers', boxMean: 'none', breaks: 'Sturges', normalCurve: false, densityCurve: false };
  const keys = (changed) => gridJobs([a, w, g], { ...settings, ...changed }).map(({ key }) => key);
  const changedBy = (changed) => keys(changed).filter((key) => !keys({}).includes(key)).length;
  assert.equal(keys({}).length, 6);
  assert.equal(changedBy({ method: 'kendall' }), 1);
  assert.equal(changedBy({ boxPoints: 'all' }), 2);
  assert.equal(changedBy({ boxPoints: 'none', smoothSpan: 0.3, pointSize: 5 }), 0);
  assert.notEqual(cellJob(a, w, settings).key, cellJob(w, a, settings).key);
  const empty = layGrid([a, g], settings, () => undefined);
  assert.ok(empty.cells.flat().every((cell) => cell.waiting));
  assert.deepEqual(empty.cells[1][0].kind, 'box');
});

test('the points of a scatter plot go to the page as two lists of numbers', () => {
  const { points } = packPoints({ figure: { kind: 'scatter', points: [{ x: 1, y: 2 }, { x: 3, y: 4 }] } }).figure;
  assert.deepEqual([[...points.x], [...points.y], points.length], [[1, 3], [2, 4], 2]);
});

test('settings: the summary statistics of a column', () => {
  const grid = pairsGrid(dataset, ['w', 'g'], rs, { summary: true });
  const known = weight.filter((value) => value !== null);
  const { summary } = grid.cells[0][0];
  assert.deepEqual([summary.n, summary.missing, summary.min, summary.max], [11, 1, 58, 84]);
  close(summary.mean, descriptive.mean(known));
  close(summary.sd, descriptive.sd(known));
  assert.deepEqual([summary.q1, summary.median, summary.q3], descriptive.quantile(known, [0.25, 0.5, 0.75]));
  assert.deepEqual(grid.cells[1][1].summary, { n: 12, missing: 0, categories: 2, mode: 'A', share: 0.5 });
  assert.equal(pairsGrid(dataset, ['w', 'g'], rs).cells[0][0].summary, undefined);
});

test('the categories of a row stand in the same order in its boxes and its crosstabs: the first at the bottom', async () => {
  const Plot = await import('@observablehq/plot');
  const { pairsCellSpec } = await import('../src/charts/pairs-grid-spec.js');
  const { defaultPairsOptions } = await import('../src/charts/pairs-options.js');
  const levels = ['I', 'II', 'III'];
  const heights = (cell, places) => {
    const { y } = pairsCellSpec(cell, { showX: true, showY: true, options: defaultPairsOptions() })(Plot, { colors: { series: ['#112233'], background: '#ffffff', text: '#000000' } });
    const drawn = Plot.scale({ y: { type: y.type, domain: y.domain, range: y.type === 'band' ? [0, 100] : [100, 0] } }); // from the top, as Plot does
    return places.map((place) => drawn.apply(place));
  };
  const boxes = heights({ kind: 'box', horizontal: true, levels, boxes: levels.map((group) => ({ group, lower: 1, q1: 2, median: 3, q3: 4, upper: 5 })) }, [0, 1, 2]);
  const table = heights({ kind: 'heatmap', xLevels: ['A'], yLevels: levels, cells: levels.map((y) => ({ x: 'A', y, n: 1, share: 1 / 3 })) }, levels);
  for (const [first, second, third] of [boxes, table]) assert.ok(first > second && second > third);
});
