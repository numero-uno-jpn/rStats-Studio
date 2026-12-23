// Balance after propensity score matching, and simple slopes. Expected values: R 4.5.2 on the same rows. Matching::Match with
// distance.tolerance = 0 (its default draws at random among partners that are nearly as close) and cobalt::bal.tab(binary = "std");
// interactions::sim_slopes, and lm for the ends of the slope along the moderator.
import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisFigures } from '../src/analyses/registry.js';
import { chartData } from '../src/charts/chart-data.js';
import { defaultChartOptions } from '../src/charts/chart-options.js';
import { presetDatasets, presetDatasetToData } from '../src/data/preset-datasets/index.js';
import { generatedPresets } from '../src/generated/examples.js';
import { exampleData, runExample } from './helpers/generated-example.js';

const near = (actual, expected, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${actual} ≠ ${expected}`);
const { variables, rows } = presetDatasetToData(presetDatasets['treated-older-patients']);
const of = (name) => variables.find((variable) => variable.name === name);
const balance = (options = {}, { data = rows, group = 'treatment', columns = ['age', 'sex', 'bmi', 'diabetes', 'systolic'] } = {}) => chartData({
  kind: 'balance', data, options: { ...defaultChartOptions(), ...options }, t: (key) => key, rt: (key) => key, locale: 'en', resultLocale: 'en', groupVariable: of(group), columnVariables: columns.map(of),
});

test('balance before and after matching: the values of R', async () => {
  const { layers, summary } = await balance();
  const expected = [0.3791206713, -0.06687285, -0.1927615195, -0.03201567, 0.2827476712, 0.06480168, -0.0250447106, -0.03497899, 0.2437347946, -0.03664687];
  assert.equal(layers.rows.length, expected.length);
  layers.rows.forEach(({ x }, i) => near(x, expected[i], 1e-7));
  assert.match(summary, /64 of 69 .*64 of 171/);
});

test('balance: the treated group can be chosen, rows with a missing value are left out and said, and what cannot be matched is explained', async () => {
  const usual = (await balance()).layers.rows.filter((_, i) => i % 2 === 0).map(({ x }) => Math.sign(x));
  const turned = (await balance({ balanceTreated: 'control' })).layers.rows.filter((_, i) => i % 2 === 0).map(({ x }) => Math.sign(x));
  assert.deepEqual(turned, usual.map((sign) => -sign));
  const holes = rows.map((row, i) => (i < 3 ? { ...row, age: null } : row));
  const left = await balance({}, { data: holes });
  assert.match(left.summary, /missing value left out: 3/);
  assert.deepEqual(left.layers.rows, (await balance({}, { data: rows.slice(3) })).layers.rows);
  await assert.rejects(balance({}, { data: rows.filter((row) => row.treatment === 'treated') }), /exactly two groups/);
  await assert.rejects(balance({}, { data: rows.map((row) => ({ ...row, age: row.treatment === 'treated' ? 80 : 40 })), columns: ['age'] }), /apart completely/);
});

test('simple slopes: the lines and the slope along the moderator are those of R', async () => {
  const preset = generatedPresets('rs:simSlopes')[0];
  const made = {};
  const value = await runExample(preset.generated, await exampleData(preset.data), 0, made);
  // The 344 rows of the sample.
  [[15.1763764, 65.6110247], [17.1511696, 48.6348557], [19.1259627, 31.6586867]].forEach(([at, slope], i) => { near(value.values[i], at); near(value.estimate[i], slope); });
  const [low, high] = [made.slopes.along[0], made.slopes.along.at(-1)];
  [low.at, low.slope, low.lower, low.upper, high.at, high.slope, high.lower, high.upper].forEach((x, i) => near(x, [13.1, 83.460447, 73.07507, 93.845824, 21.5, 11.250444, -1.583669, 24.084557][i]));
  // The upper bound, 25.50, lies beyond the data and is not drawn.
  assert.equal(made.slopes.bounds.length, 1);
  near(made.slopes.bounds[0], 21.357734);
  const lines = [[172, 2077.4725], [231, 5948.52296], [172, 2656.50163], [231, 5525.95811], [172, 3235.53076], [231, 5103.39327]];
  assert.deepEqual(made.slopes.lines.map(({ x }) => x), lines.map(([x]) => x));
  made.slopes.lines.forEach(({ y }, i) => near(y, lines[i][1]));
  // A record of before has no slopes, and no figure.
  assert.deepEqual(analysisFigures({ section: 'rs:simSlopes', options: { generatedForms: { 'rs:simSlopes': made.state } }, result: { kind: 'generated', fn: 'simSlopes', values: value } }, 'en').filter(({ id }) => id.startsWith('slope') || id === 'simpleSlopes'), []);
});
