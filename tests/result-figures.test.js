import test from 'node:test';
import assert from 'node:assert/strict';
import * as Plot from '@observablehq/plot';
import * as rs from '@numero-uno-jpn/rstats';
import * as tests from '@numero-uno-jpn/rstats/tests';
import { analysisFigures } from '../src/analyses/registry.js';
import { chartBuilderSpec } from '../src/charts/chart-builder.js';
import { chartData, chartDataTable } from '../src/charts/chart-data.js';
import { defaultChartOptions } from '../src/charts/chart-options.js';
import { createTranslator } from '../src/i18n/messages.js';
import { runTTestAnalysis } from '../src/services/ttest-analysis.js';

const near = (actual, expected, message = '') => assert.ok(Math.abs(actual - expected) <= 1e-8 * Math.max(1, Math.abs(expected)), `${message} ${actual} ≠ ${expected}`);
const number = (id, name, label) => ({ id, name, label, type: 'number', role: 'continuous' });
const variables = [number('a', 'score', '得点'), { id: 'b', name: 'group', type: 'text', role: 'nominal' }, number('c', 'later')];
const x = [18.2, 24.1, 16.7, 28.3, 21.9, 19.4];
const y = [31.5, 19.8, 27.2, 35.6, 29.9, 40.3];
const long = [...x.map((score) => ({ score, group: 'A' })), ...y.map((score) => ({ score, group: 'B' }))].map((row, index) => ({ __rowId: `r${index}`, later: null, ...row }));
const wide = x.map((score, index) => ({ __rowId: `r${index}`, score, group: 'A', later: y[index] }));

function ttest(input, rows, groups = []) {
  const { values, ...testInfo } = runTTestAnalysis({ firstValues: x, secondValues: y, mu: 0, alternative: 'two.sided', confLevel: 0.95, ...input }, rs.tTest, rs);
  return {
    section: { paired: 'repeated', oneSample: 'one-sample' }[input.mode] ?? 'groups', options: { outcomeVariable: 'a', groupVariable: 'b', repeatedVariables: ['a', 'c'] },
    inputSnapshot: { dataset: { id: 'd', variables, rows } }, result: { kind: 'test', values, groups, testInfo },
  };
}

/** What components/ResultFigures.vue does: the data of the figure, then its chart. */
async function drawn(figure, significance = 'none') {
  const rt = createTranslator('en');
  const options = { ...defaultChartOptions(), ...figure.options, significance };
  const { payload: given, context, kind, rows, x: xVariable, y: yVariable, group: groupVariable, xCategorical = false } = figure;
  const api = { core: rs, tests };
  const data = given
    ? { kind, xScaleType: 'linear', yScaleType: 'linear', summary: '', ...(typeof given === 'function' ? await given(api) : given), ...(given.numeric ? { needsNumericX: true } : {}) }
    : await chartData({ ...context, kind, data: typeof rows === 'function' ? rows(api) : rows, xVariable, yVariable, groupVariable, xCategorical, options, t: rt, rt, resultLocale: 'en' });
  const spec = chartBuilderSpec(Plot, { width: 640, height: 320, colors: {} }, { ...data, options, pairs: figure.pairs, locale: 'en' });
  assert.ok(spec.marks.flat(Infinity).filter(Boolean).length, `${figure.id} has marks`);
  const table = chartDataTable(data, 'g');
  assert.ok(table.columns.length && table.rows.length, `${figure.id} has its table`);
  return { data, spec };
}

test('t-test figures: the means and intervals are those of R (4.5.2, t.test)', async () => {
  const record = ttest({ mode: 'independent', varEqual: false }, long, ['A', 'B']);
  const figures = analysisFigures(record, 'en');
  assert.deepEqual(figures.map(({ id }) => id), ['means', 'box', 'histogram', 'qq']);
  const { data } = await drawn(figures[0]);
  const text = JSON.stringify(data.layers);
  const numbers = (text.match(/-?\d+\.\d+/g) ?? []).map(Number);
  for (const expected of [16.9446593878, 25.9220072788, 23.3182074290, 38.1151259043]) {
    assert.ok(numbers.some((value) => Math.abs(value - expected) < 1e-8), `${expected} in ${text.slice(0, 400)}`);
  }
  for (const figure of figures) await drawn(figure, 'p');
});

test('paired and one-sample figures; a saved record has the same ones; a record without its rows has none', async () => {
  const paired = ttest({ mode: 'paired' }, wide);
  for (const record of [paired, JSON.parse(JSON.stringify(paired))]) {
    const figures = analysisFigures(record, 'ja');
    assert.deepEqual(figures.map(({ id }) => id), ['paired', 'differences', 'differencesQq']);
    for (const figure of figures) await drawn(figure, 'stars');
  }
  const one = analysisFigures(ttest({ mode: 'oneSample', mu: 20 }, wide), 'en');
  for (const figure of one) await drawn(figure);
  const bare = ttest({ mode: 'independent' }, undefined, ['A', 'B']);
  assert.deepEqual(analysisFigures(bare, 'en'), []);
});

test('logistic regression: the fitted curve and its band are those of R (predict, type = "link")', async () => {
  const outcome = [0, 0, 1, 0, 1, 1, 0, 1, 1, 1];
  const dose = [1, 2, 2.5, 3, 3.5, 4, 4.2, 5, 6, 7];
  const fit = rs.glm('y ~ dose', { y: outcome, dose: dose }, { family: 'binomial' });
  const columns = [number('a', 'y'), number('b', 'dose')];
  const record = {
    section: 'glm', options: { glmConfidence: 0.95 }, tableLocale: 'en',
    inputSnapshot: { dataset: { id: 'd', variables: columns, rows: dose.map((value, index) => ({ __rowId: `r${index}`, y: outcome[index], dose: value })) } },
    result: { kind: 'glm', values: rs.glmSummary(fit), fit, confint: null },
  };
  const figures = analysisFigures(record, 'en');
  assert.deepEqual(figures.map(({ id }) => id), ['coefficients', 'probability', 'roc']);
  const { data } = await drawn(figures[1]);
  const { bands } = data.layers;
  [[0, 0.0823205127243, 0.00218442802059, 0.786130821954], [39, 0.7129954565995, 0.27913771190907, 0.940960634425], [79, 0.9868272015561, 0.22452718132937, 0.999948411392]].forEach(([at, mean, low, high]) => {
    near(bands[at].fit, mean); near(bands[at].confLower, low); near(bands[at].confUpper, high);
  });
  for (const figure of figures) await drawn(figure);
});

test('generated repeated-measures and paired rank tests: one line for each subject', async () => {
  const columns = [{ id: 's', name: 'subject', type: 'text', role: 'nominal' }, { id: 't', name: 'time', type: 'text', role: 'nominal' }, number('v', 'value'), number('w', 'after')];
  const rows = x.flatMap((value, index) => [{ subject: `s${index}`, time: 'before', value, after: y[index] }, { subject: `s${index}`, time: 'after', value: y[index], after: y[index] }])
    .map((row, index) => ({ __rowId: `r${index}`, ...row }));
  const make = (section, state) => ({ section, options: { generatedForms: { [section]: { values: {}, slots: {}, ...state } } }, inputSnapshot: { dataset: { id: 'd', variables: columns, rows } }, result: { kind: 'generated', values: { pValue: 0.03 } } });
  const cases = [
    [make('rs:aovEz', { values: { 'options.id': { column: 's' }, 'options.dv': { column: 'v' }, 'options.within': { columns: ['t'] } } }), ['repeated']],
    [make('rs:friedmanTest', { slots: { response: 'v', group: 't', block: 's' } }), ['repeated']],
    [make('rs:friedmanTest', { values: { y: { columns: ['v', 'w'] } } }), ['paired']],
    [make('rs:wilcoxTest', { values: { x: { column: 'v' }, y: { column: 'w' }, 'options.paired': true } }), ['paired', 'differences', 'differencesQq']],
    [make('rs:wilcoxTest', { slots: { response: 'v', group: 't' } }), ['box', 'histogram']],
    [make('rs:aov', { slots: { response: 'v', predictors: ['t', 's'] } }), ['interaction', 'box']],
    // A formula the user wrote is not taken apart.
    [make('rs:aov', { formula: 'v ~ t', slots: { response: 'v', predictors: ['t'] } }), []],
  ];
  for (const [record, ids] of cases) {
    const figures = analysisFigures(record, 'en');
    assert.deepEqual(figures.map(({ id }) => id), ids, record.section);
    for (const figure of figures) await drawn(figure, 'p');
  }
});

test('difficult data: missing values, one value in a group, one group, long names', async () => {
  const name = 'A very long name of a group that does not fit under its place on the axis';
  const rows = [{ score: 1, group: name }, { score: null, group: name }, { score: 3, group: 'B' }, { score: 4, group: 'B' }, { score: 5, group: null }].map((row, index) => ({ __rowId: `r${index}`, later: null, ...row }));
  const record = ttest({ mode: 'independent', varEqual: false }, rows, [name, 'B']);
  for (const figure of analysisFigures(record, 'en')) await drawn(figure, 'p');
});

const typed = (fn, values, result) => ({ section: 'rs:' + fn, options: { generatedForms: { ['rs:' + fn]: { values, slots: {} } } }, result: { kind: 'generated', values: result } });

test('power curve, predictive values and a distribution: the values of R 4.5.2 and of Bayes', async () => {
  const input = { delta: 0.5, sd: 1, power: 0.8 };
  const [power] = analysisFigures(typed('powerTTest', { 'options.delta': 0.5, 'options.sd': 1, 'options.power': 0.8 }, rs.powerTTest(input)), 'en');
  const { data: { layers } } = await drawn(power);
  assert.ok(Math.abs(rs.powerTTest({ n: 30, delta: 0.5, sd: 1 }).power - 0.477840985941) < 1e-9);
  // Between two points of the curve lies power.t.test(n = 30, delta = 0.5, sd = 1).
  const at = layers.lines.findIndex(({ x: n }) => n >= 30);
  assert.ok(layers.lines[at - 1].y <= 47.7840985941 && 47.7840985941 <= layers.lines[at].y, JSON.stringify(layers.lines.slice(at - 1, at + 1)));
  // P(X <= 0) is 0.5 and its quantile 0: a result of 0 has its figure as well.
  const [zero] = analysisFigures(typed('qnorm', { p: 0.5 }, 0), 'en');
  assert.equal(zero.note, 'P(X ≤ 0) = 0.5');
  await drawn(zero);
  const { predictiveFigure } = await import('../src/analyses/predictive-values.js');
  const { data } = await drawn(predictiveFigure([[90, 20], [10, 80]], { T: (key) => key, W: (key) => key }));
  near(data.layers.lines.find(({ x: share, name }) => share === 1 && name === 'accuracy.ppv').y, 100 * (0.9 * 0.01) / (0.9 * 0.01 + 0.2 * 0.99));
});

test('sample sizes: the curve goes through the result; none where no size can reach the power', async () => {
  const curveOf = async (fn, values, result) => {
    const [figure] = analysisFigures(typed(fn, values, result), 'en');
    const { data: { layers: { lines } } } = await drawn(figure);
    return { figure, at: (x) => lines.find((point) => Math.abs(point.x - x) < 1e-9)?.y, lines };
  };
  // 249 pairs, the smallest number that reaches the power.
  const paired = { pb: 0.2, pc: 0.1, power: 0.8, 'options.nmax': 2000 };
  const size = tests.ssizePaired2x2(0.2, 0.1, 0.8);
  const { figure, at, lines } = await curveOf('ssizePaired2x2', paired, size);
  assert.equal(figure.options.refX, 249); near(at(249), 100 * size.power); assert.ok(lines.at(-1).y > 95);
  // Groups of different sizes: the ratio stays.
  const trial = { nE: 200, nC: 100, pE: 0.2, pC: 0.3, RR: 0.7 };
  const unequal = await curveOf('powerCT', trial, tests.powerCT(200, 100, 0.2, 0.3, 0.7));
  const { x, y: power } = unequal.lines[40];
  near(power, 100 * tests.powerCT(x, x / 2, 0.2, 0.3, 0.7));
  const equivalence = { alpha: 0.05, beta: 0.2, sigma: 10, k: 2, delta: 3, margin: 0.5 };
  const means = await curveOf('twoSampleMeanEquivalence', equivalence, tests.twoSampleMeanEquivalence(0.05, 0.2, 10, 2, 3, 0.5));
  near(means.at(tests.twoSampleMeanEquivalence(0.05, 0.2, 10, 2, 3, 0.5)), 80);
  assert.deepEqual(analysisFigures(typed('twoSampleMeanEquivalence', { ...equivalence, margin: 4 }, tests.twoSampleMeanEquivalence(0.05, 0.2, 10, 2, 3, 4)), 'en'), []);
});

test('charts for a result: they suit its columns, repeat no figure and need columns still in the data', async () => {
  const { relatedCharts } = await import('../src/analyses/related-charts.js');
  const variables = [['a', 'integer', 'continuous'], ['b', 'number', 'continuous'], ['g', 'factor', 'nominal'], ['h', 'factor', 'nominal']].map(([id, type, role]) => ({ id, name: id, type, role }));
  const rows = Array.from({ length: 40 }, (_, i) => ({ a: i, b: (i * 2) % 7, g: 'xy'[i % 2], h: 'pqr'[i % 3] }));
  const kinds = (slots, figures = [{ id: 'means', kind: 'summary', source: true }]) => relatedCharts({ section: 'rs:x', options: { generatedForms: { 'rs:x': { slots, values: {} } } } }, figures, variables, rows).map(({ kind }) => kind);
  assert.deepEqual(kinds({ y: 'a', g: 'g' }), ['ridgeline', 'box', 'density']);
  assert.deepEqual(kinds({ y: 'a', g: ['g', 'h'] }), ['heatmap', 'ridgeline', 'box']);
  assert.deepEqual(kinds({ x: ['a', 'b'] }, [{ id: 'paired', kind: 'paired', source: true }]), ['dumbbell', 'scatter', 'contour']);
  assert.deepEqual(kinds({ x: ['g', 'h'] }), ['heatmap', 'mosaic', 'alluvial']);
  assert.deepEqual(kinds({ x: 'removed' }), []);
  assert.deepEqual(kinds({ x: 'a' }, [{ id: 'forecast', kind: 'curve' }]), []);
});

test('time-dependent ROC curves, without and with competing risks', async () => {
  const time = Array.from({ length: 80 }, (_, i) => 1 + ((i * 37) % 60));
  const marker = time.map((value, i) => -value + ((i * 13) % 25));
  for (const events of [2, 3]) {
    const value = tests.timeROC(time, time.map((_, i) => i % events), marker, { times: [15, 30], cause: 1 });
    const [roc] = analysisFigures(typed('timeROC', {}, value), 'en');
    assert.equal(Boolean(value.auc1), events === 3);
    assert.match(roc.payload.layers.lines[0].name, /AUC 0\.\d/);
    await drawn(roc);
  }
});
