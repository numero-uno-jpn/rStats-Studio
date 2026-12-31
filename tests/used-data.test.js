// The rows, categories, numbers and settings an analysis uses are those the user chose. Expected values: the same rows
// taken by hand and given to the engine, or arithmetic.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ref } from 'vue';
import * as causal from '@numero-uno-jpn/rstats/causal';
import * as multivariate from '@numero-uno-jpn/rstats/multivariate';
import * as rsTests from '@numero-uno-jpn/rstats/tests';
import { useAnalysisChoices } from '../src/composables/useAnalysisChoices.js';
import { useAnalysisOptions } from '../src/composables/useAnalysisOptions.js';
import { DATA_NOTES } from '../src/i18n/data-notes.js';
import { orderedLevels } from '../src/services/data-definitions.js';
import { readOrder } from '../src/services/factor-orders.js';
import { buildTableOne, defaultTableOneSettings, defaultTarget } from '../src/services/table-one.js';
import { usedRows } from '../src/services/used-rows.js';
import { api, column, runAnalysis, table, words } from './helpers/run-analysis.js';

const near = (actual, expected, tolerance = 1e-9) => {
  assert.equal(actual.length, expected.length);
  actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) < tolerance, `${i}: ${value} vs ${expected[i]}`));
};
let seed = 7;
const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const tableOne = { tests: rsTests, descriptive: api.core, causal };

test('Table 1: a correlation leaves out the rows with a missing value (C-1)', () => {
  const x = [50, 52, 54, 57, null, 60, null, 58];
  const y = [1, 3, 2, 4, 5, null, 1, 5];
  const data = table([column('x'), column('y')], x.map((value, i) => [value, y[i]]));
  const model = buildTableOne(data, { ...defaultTableOneSettings(), targets: [defaultTarget(data.variables[0], x)], grouping: { column: null, byContinuous: true }, continuousColumns: ['y'] }, tableOne);
  const cell = model.rows.find((row) => row.kind === 'continuous').cells['cor:y'];
  assert.equal(cell.n, 5);
  near([cell.correlation], [rsTests.corTest([50, 52, 54, 57, 58], [1, 3, 2, 4, 5]).estimate]);
});

test('Table 1: one level of two shown is tested by trend against the rest, with its SMD (C-17)', () => {
  const rows = Array.from({ length: 60 }, (_, i) => [['l', 'm', 'h'][i % 3], random() < 0.2 + 0.2 * (i % 3) ? 'yes' : 'no']);
  const data = table([column('g', 'text', 'ordinal', { levels: ['l', 'm', 'h'] }), words('e')], rows);
  const base = defaultTableOneSettings();
  const [both, one] = [true, false].map((enabled) => buildTableOne(data, {
    ...base, options: { ...base.options, showPValue: true, showSMD: true }, grouping: { ...base.grouping, column: 'g', ordered: true },
    targets: [{ ...defaultTarget(data.variables[1], ['yes', 'no']), levels: [{ value: 'yes', enabled: true }, { value: 'no', enabled }] }],
  }, tableOne).rows.find((row) => row.kind === 'categorical'));
  assert.equal(one.test, 'cochran-armitage');
  assert.ok(Number.isFinite(both.result.pValue) && Number.isFinite(both.smd.value));
  near([one.result.pValue, one.smd.value], [both.result.pValue, both.smd.value]);
});

const competing = [[1, 1, 'x'], [2, 2, 'x'], [3, 1, 'y'], [4, 2, 'y'], [5, 1, 'x'], [6, 2, 'y'], [7, 0, 'z'], [8, 0, 'z']];
const competingColumns = [column('t'), column('s', 'integer', 'nominal'), words('g')];
test('competing risks: a censoring value in no row used is no censoring, and is said (C-2)', async () => {
  const options = { cumincTimeVariable: 't', cumincStatusVariable: 's', cumincCencode: '0' };
  const all = await runAnalysis('cuminc', table(competingColumns, competing), options);
  assert.equal(all.result.dataNotes, undefined);
  const { result, text } = await runAnalysis('cuminc', table(competingColumns, competing, { rowFilter: { expression: 'g != "z"' } }), options);
  // Six people, each with an event, three of each kind.
  near(result.curveSummaries.map((curve) => curve.y), [0.5, 0.5]);
  assert.deepEqual(result.dataNotes, [{ key: 'cumincNoCensoring', values: { value: '0' } }]);
  assert.match(text('ja'), /打ち切りの値「0」がありません/);
  assert.match(text('de'), /Zensierungswert „0“/);
});

test('MANOVA: groups written as numbers are groups (C-4)', async () => {
  const rows = Array.from({ length: 30 }, (_, i) => { const g = 1 + (i % 3); return [g, 'g' + g, random() + (g === 2 ? 1.5 : 0), random() * 2 - (g === 2 ? 1 : 0)]; });
  const data = table([column('g', 'integer', 'nominal'), words('w'), column('a'), column('b')], rows);
  const [numbers, text] = await Promise.all(['g', 'w'].map(async (predictor) => (await runAnalysis('multivariate', data, { multivariateMethod: 'manova', multivariateResponses: ['a', 'b'], multivariatePredictors: [predictor] })).result.summary.Pillai));
  assert.equal(numbers.values[0][0], 2);
  assert.deepEqual(numbers.values, text.values);
});

const sizes = ['low', 'mid', 'high'];
const modelRows = Array.from({ length: 60 }, (_, i) => [i % 3 * 2 + random(), sizes[i % 3], [1, 2, 3][(i * 7 + (i > 20)) % 3], i * 5 % 7 < 3 ? 1 : 0, ['Yes, often', 'No', 'Yes, rarely'][(i * 5 + (i > 30)) % 3], random() * 5]);
const modelColumns = [column('y'), words('g'), column('c', 'integer', 'nominal'), column('b', 'integer', 'nominal'), words('k'), column('x')];
const pull = (index) => modelRows.map((row) => row[index]);
const frame = { y: pull(0), g: pull(1), c: pull(2), b: pull(3), k: pull(4), x: pull(5) };
const withLevels = (levels, more = {}) => modelColumns.map((variable) => (levels[variable.id] ? { ...variable, levels: levels[variable.id], ...more } : variable));
const logit = { glmResponseVariable: 'b', glmFamily: 'binomial', glmLink: 'logit' };
const linear = { outcomeVariable: 'y', predictorVariable: '' };

test('GLM: the order of one factor leaves the defined order of the others (C-5)', async () => {
  const data = table(withLevels({ g: ['mid', 'low', 'high'] }), modelRows);
  const { result } = await runAnalysis('glm', data, { ...logit, glmFormula: 'b ~ factor(g) + factor(c)', glmLevels: '{"c":["3","1","2"]}' });
  near(result.fit.coefficients, api.core.glm('b ~ g + c', { ...frame, c: frame.c.map(String) }, { family: 'binomial', levels: { g: ['mid', 'low', 'high'], c: ['3', '1', '2'] } }).coefficients);
});

test('Cox: the order defined for a numeric factor is used (C-6)', async () => {
  const data = table(withLevels({ c: ['3', '1', '2'] }), modelRows.map((row) => [row[0] + 1, ...row.slice(1)]));
  const { result, tables } = await runAnalysis('coxph', data, { coxFormula: 'Surv(y, b) ~ factor(c)', coxEventValue: '1', coxTimeVariable: 'y', coxStatusVariable: 'b' });
  const survival = await runAnalysis('coxph', table(modelColumns.map((variable) => (variable.id === 'c' ? words('c', { levels: ['3', '1', '2'] }) : variable)), data.rows.map((row) => [row.y, row.g, String(row.c), row.b, row.k, row.x])), { coxFormula: 'Surv(y, b) ~ c', coxEventValue: '1', coxTimeVariable: 'y', coxStatusVariable: 'b' });
  near(result.values.coefficients, survival.result.values.coefficients);
  assert.match(JSON.stringify(tables()[0].rows), /reference: 3/);
});

test('linear regression, GLM: categories that came after an order was kept stay in the model (C-11)', async () => {
  const expected = { levels: { g: ['mid', 'low', 'high'] } };
  const lm = await runAnalysis('regression', table(modelColumns, modelRows), { ...linear, regressionFormula: 'y ~ x + factor(g)', regressionLevels: { g: ['mid', 'low'] } });
  near(lm.result.values.coefficients, api.core.lm('y ~ x + g', frame, expected).coefficients);
  const glm = await runAnalysis('glm', table(modelColumns, modelRows), { ...logit, glmFormula: 'b ~ factor(g)', glmLevels: '{"g":["mid","low"]}' });
  near(glm.result.fit.coefficients, api.core.glm('b ~ g', frame, { family: 'binomial', ...expected }).coefficients);
  const ordinal = (levels) => runAnalysis('regression', table(modelColumns, modelRows), { regressionModelType: 'ordinal', ordinalResponseVariable: 'c', ordinalPredictorVariables: ['g'], ordinalPlotVariable: 'g', ordinalLevels: JSON.stringify(levels) });
  assert.deepEqual((await ordinal({ c: ['2', '1'], g: ['mid', 'low'] })).result.fit.coefficients, (await ordinal({ c: ['2', '1', '3'], g: ['mid', 'low', 'high'] })).result.fit.coefficients);
});

test('an order of categories with commas in their names, as a list and as the text of older work (C-12)', async () => {
  const order = ['No', 'Yes, often', 'Yes, rarely'];
  const expected = api.core.lm('y ~ k', frame, { levels: { k: order } }).coefficients;
  for (const kept of [order, 'No,Yes, often,Yes, rarely']) {
    near((await runAnalysis('regression', table(modelColumns, modelRows), { ...linear, regressionFormula: 'y ~ factor(k)', regressionLevels: { k: kept } })).result.values.coefficients, expected);
  }
  assert.deepEqual(readOrder('a, b,a', ['a', 'a, b']), ['a, b', 'a']);
  assert.deepEqual(readOrder('b, a', ['a', 'b']), ['b', 'a']);
  assert.deepEqual(readOrder('gone,b', ['a', 'b']), ['gone', 'b']);
});

test('the category shown as the reference is the one calculated with (C-13)', async () => {
  assert.deepEqual(orderedLevels(words('g'), pull(1)), ['high', 'low', 'mid']);
  assert.deepEqual(orderedLevels(words('g', { levels: sizes }), pull(1)), sizes);
  assert.deepEqual(orderedLevels(column('c', 'integer', 'nominal'), [10, 2, 1]), ['1', '2', '10']);
  const { tables } = await runAnalysis('regression', table(modelColumns, modelRows), { ...linear, regressionFormula: 'y ~ factor(g)' });
  assert.match(JSON.stringify(tables()[0].rows), /reference: high/);
});

test('GLM: a column set back to continuous is one slope, whatever order is left (C-15)', async () => {
  const data = table(withLevels({ c: ['3', '1', '2'] }, { role: 'continuous' }), modelRows);
  for (const glmLevels of ['', '{"c":["3","1","2"]}']) {
    const { result } = await runAnalysis('glm', data, { ...logit, glmFormula: 'b ~ c', glmLevels });
    near(result.fit.coefficients, api.core.glm('b ~ c', frame, { family: 'binomial' }).coefficients);
  }
});

test('estimated means: the table has the adjusted intervals of its figure, and names the adjustment (C-16)', async () => {
  const { result } = await runAnalysis('regression', table(modelColumns, modelRows), { ...linear, regressionFormula: 'y ~ factor(g) + x', regressionEmmEnabled: true, regressionEmmVariables: ['g'], regressionEmmAdjust: 'bonferroni' });
  const { summary, plotData } = result.emm;
  assert.match(summary.messages.join(' '), /bonferroni method for 3 estimates/);
  // Bonferroni for three means: the 1 - 0.05 / 6 quantile of t.
  const critical = api.core.qt(1 - 0.05 / 6, summary.data.df[0]);
  near(summary.data['upper.CL'], summary.data.emmean.map((mean, i) => mean + critical * summary.data.SE[i]), 1e-7);
  near(plotData.layers.means.map((mean) => mean['upper.CL']), summary.data['upper.CL']);
});

test('GLM: no word of an absent contrast (C-21)', async () => {
  const { result } = await runAnalysis('glm', table(modelColumns, modelRows), { ...logit, glmFormula: 'b ~ factor(c) + g' });
  assert.deepEqual((result.fit.warnings ?? []).filter((text) => /absent/.test(text)), []);
  const twelve = [...Array.from({ length: 10 }, (_, i) => column('z' + i)), column('n', 'integer', 'nominal'), column('b', 'integer', 'nominal')];
  const wide = await runAnalysis('glm', table(twelve, modelRows.map((row) => [...Array(10).fill(row[5]), row[2], row[3]])), { ...logit, glmFormula: 'b ~ factor(n)' });
  assert.deepEqual((wide.result.fit.warnings ?? []).filter((text) => /absent/.test(text)), []);
});

const qcColumns = [words('g'), column('c', 'integer'), column('n', 'integer')];
const chart = (type, rows, more = {}) => runAnalysis('quality-control', table(qcColumns, rows), { qualityValueVariable: 'c', qualityChartType: 'shewhart', qualitySubgroupVariable: 'g', qualityQccType: type, ...more });
test('u and p charts: counts and sizes from the same rows (C-7)', async () => {
  const rows = [['a', 3, 10], ['a', 2, null], ['b', 4, 10], ['c', 4, 10], ['d', null, 10], ['d', 5, 10]];
  for (const type of ['u', 'p']) {
    const { result } = await chart(type, rows, { qualitySizeVariable: 'n' });
    near(result.values.statistics, [0.3, 0.4, 0.4, 0.5]);
    near([result.values.center], [16 / 40]);
    assert.deepEqual(result.dataNotes, [{ key: 'qualityRowsLeftOut', values: { count: 2 } }]);
  }
});

test('c chart: a group without a value is left out, not 0 (C-8)', async () => {
  const { result } = await chart('c', [['a', 3, 1], ['a', 2, 1], ['b', null, 1], ['c', 4, 1], ['d', 5, 1], ['e', 3, 1]]);
  assert.deepEqual(result.values.statistics, [5, 4, 5, 3]);
  assert.equal(result.values.center, 4.25);
  assert.deepEqual(result.values.labels, ['a', 'c', 'd', 'e']);
  assert.deepEqual(result.dataNotes, [{ key: 'qualityGroupsLeftOut', values: { names: 'b' } }]);
});

test('CUSUM, EWMA and g charts go on after a missing point, with the numbers of the data (C-9)', async () => {
  const values = [10, 11, 9, null, 10, 12, 10, 11, 9, 10, 14, 15, 15, 16, null];
  const present = values.filter((value) => value !== null);
  const number = (point) => (point > 3 ? point + 1 : point);
  const data = table([column('v')], values.map((value) => [value]));
  const run = async (options) => (await runAnalysis('quality-control', data, { qualityValueVariable: 'v', ...options })).result;
  const cusum = await run({ qualityChartType: 'cusum' });
  const direct = api.core.cusum(present, { headStart: 0, decisionInterval: 5, seShift: 1 });
  near(cusum.values.pos.filter((value) => !Number.isNaN(value)), direct.pos);
  assert.ok(Number.isNaN(cusum.values.pos[3]));
  assert.ok(direct.violations.upper.length);
  assert.deepEqual(cusum.values.violations.upper, direct.violations.upper.map(number));
  assert.deepEqual(cusum.plotData.layers.sums.filter((point) => point.side === 'upper' && point.violation).map((point) => point.x), direct.violations.upper.map(number));
  assert.deepEqual(cusum.dataNotes, [{ key: 'qualityPointsLeftOut', values: { names: '4' } }]);
  const ewma = await run({ qualityChartType: 'ewma' });
  const smooth = api.core.ewma(present, { lambda: 0.2, nsigmas: 3 });
  near(ewma.values.y.filter((value) => !Number.isNaN(value)), smooth.y);
  assert.deepEqual(ewma.values.violations, smooth.violations.map(number));
  assert.ok(Number.isFinite((await run({ qualityChartType: 'shewhart', qualityQccType: 'g' })).values.center));
});

test('series: a row without its place in time stops the analysis; empty rows at the end do not (C-10)', async () => {
  const series = Array.from({ length: 40 }, (_, i) => [i, 100 + 5 * i + (random() - 0.5)]);
  const columns = [column('d'), column('v')];
  const settings = {
    arima: { arimaValueVariable: 'v', arimaOrderVariable: 'd' }, ets: { etsValueVariable: 'v', etsOrderVariable: 'd', etsModel: 'AAN' },
    decomposition: { decompValueVariable: 'v', decompOrderVariable: 'd', decompFrequency: 4 }, stationarity: { stationValueVariable: 'v', stationOrderVariable: 'd' },
    tscv: { tscvValueVariable: 'v', tscvOrderVariable: 'd', tscvInitialWindow: 30 },
    'forecast-comparison': { forecastCompareValueVariable: 'v', forecastCompareOrderVariable: 'd', forecastCompareModels: ['naive', 'meanf'] },
  };
  const unplaced = series.map((row, i) => (i === 5 ? [null, row[1]] : row));
  for (const [section, options] of Object.entries(settings)) {
    await assert.rejects(runAnalysis(section, table(columns, unplaced), options), (error) => /“d”.*1 of the rows/.test(error.message), section);
  }
  const forecast = async (rows) => (await runAnalysis('ets', table(columns, rows), settings.ets)).result.forecast.mean;
  const expected = await forecast(series);
  assert.deepEqual(await forecast([...series.slice(20), ...series.slice(0, 20), [null, null]]), expected);
  const studies = [['a', 0.1, 0.2, 1], ['b', 0.3, 0.2, null], ['c', 0.2, 0.1, 3], ['d', null, 0.1, null]];
  const cumulative = { metaStudyVariable: 's', metaEffectVariable: 'e', metaSeVariable: 'se', metaCumulativeOrderVariable: 'o' };
  const studyColumns = [words('s'), column('e'), column('se'), column('o')];
  // Study d has no effect: it is not used, so its missing order is no obstacle.
  await assert.rejects(runAnalysis('meta-cumulative', table(studyColumns, studies), cumulative), /1 of the rows/);
  assert.deepEqual((await runAnalysis('meta-cumulative', table(studyColumns, studies.filter(([name]) => name !== 'b')), cumulative)).result.studyLabels, ['a', 'c']);
});

test('correspondence analysis: supplementary categories are kept by name (C-14)', async () => {
  const counts = [['X', 'p', 9], ['X', 'q', 2], ['X', 'r', 1], ['A', 'p', 5], ['A', 'q', 8], ['A', 'r', 3], ['B', 'p', 4], ['B', 'q', 4], ['B', 'r', 9], ['C', 'p', 2], ['C', 'r', 7], ['C', 'q', 6]];
  const rows = counts.flatMap(([a, b, n]) => Array.from({ length: n }, () => [a, b]));
  const run = async (sup, more, dimensions = 2) => (await runAnalysis('multivariate', table([words('a'), words('b')], rows, more), { multivariateMethod: 'ca', multivariateCaRows: 'a', multivariateCaColumns: 'b', multivariateCaDimensions: dimensions, multivariateCaSupRows: sup })).result.fit;
  const named = await run('["X"]');
  assert.deepEqual([named.rownames, named.rowsup], [['A', 'B', 'C', 'X'], [4]]);
  assert.deepEqual((await run('1')).sv, named.sv); // kept as a place until 0.3.0
  const without = await run('["X"]', { rowFilter: { expression: 'a != "X"' } });
  assert.deepEqual([without.rownames, without.rowsup ?? []], [['A', 'B', 'C'], []]);
  // One dimension kept of the two there are: a map of one axis, no error.
  assert.equal((await run('', {}, 1)).nd, 1);
  near(without.sv, multivariate.ca([[5, 8, 3], [4, 4, 9], [2, 6, 7]], { nd: 2 }).sv);
});

test('observations without a label have the number of their worksheet row (C-19)', async () => {
  const data = table([column('a'), column('b')], [[1, 1], [null, 2], [9, 9], [1.2, 1], [9, 8], [2, 1]], { rowFilter: { expression: 'a != 1' } });
  const cluster = await runAnalysis('multivariate', data, { multivariateMethod: 'cluster', multivariateVariables: ['a', 'b'], multivariateClusters: 2 });
  assert.deepEqual(cluster.result.partition.names, ['3', '4', '5', '6']);
  const pca = await runAnalysis('multivariate', data, { multivariateMethod: 'pca', multivariateVariables: ['a', 'b'] });
  assert.deepEqual(pca.result.plotData.layers.observations.map((point) => point.index), [3, 4, 5, 6]);
});

test('meta-regression: the moderator has its name in the text (C-20)', async () => {
  const data = table([words('s'), column('e'), column('se'), column('dose')], [['a', 0.1, 0.2, 1], ['b', 0.3, 0.2, 2], ['c', 0.2, 0.1, 3], ['d', 0.6, 0.2, 4], ['f', 0.5, 0.2, 6]]);
  const { text } = await runAnalysis('meta-regression', data, { metaStudyVariable: 's', metaEffectVariable: 'e', metaSeVariable: 'se', metaModeratorVariable: 'dose' });
  assert.match(text(), /^dose\s+-?\d/m);
});

test('survival: an ID chosen before is not used without a start time (C-22)', async () => {
  const data = table([column('t'), column('s', 'integer', 'nominal'), column('i', 'text', 'id')], Array.from({ length: 20 }, (_, i) => [i + 1, i % 2, 'a' + i]));
  const options = { survivalTimeVariable: 't', survivalStatusVariable: 's', survivalEventValue: '1' };
  assert.deepEqual((await runAnalysis('survival', data, { ...options, survivalIdVariable: 'i' })).result.values.surv, (await runAnalysis('survival', data, options)).result.values.surv);
});

test('the settings count the groups and values of the rows used (C-2, C-18)', async () => {
  const dataset = ref(table(competingColumns, competing, { rowFilter: { expression: 'g != "z"' } }));
  const options = useAnalysisOptions(dataset);
  const refs = options.analysisOptionRefs;
  const choices = useAnalysisChoices({ ...options, ...refs, dataset, section: ref('groups') });
  refs.cumincStatusVariable.value = 's';
  refs.cumincCencode.value = '0';
  refs.groupVariable.value = 'g';
  await Promise.resolve();
  assert.equal(choices.groupTestChoices.value.count, 2);
  assert.deepEqual(choices.cumincStatusLevels.value, ['1', '2', '0']);
  assert.equal(refs.cumincCencode.value, '0');
  assert.equal(usedRows({ ...dataset.value, rowFilter: { expression: 'g !=' } }).length, competing.length);
});

test('the notes about the data are in every language with their values', () => {
  for (const [key, texts] of Object.entries(DATA_NOTES)) {
    assert.equal(texts.length, 8, key);
    // The same values in each; some notes have none.
    const valuesIn = (text) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const text of texts) assert.deepEqual(valuesIn(text), valuesIn(texts[0]), key);
  }
});

test('polynomial contrasts are named by the column, not by its place in the data', async () => {
  const data = table(withLevels({ g: sizes }), modelRows);
  const { tables } = await runAnalysis('regression', data, { ...linear, regressionFormula: 'y ~ g', regressionContrasts: { g: 'contr.poly' } });
  assert.match(JSON.stringify(tables()[0].rows), /g\.L.*g\.Q/);
});

test('comparing forecasts: the known future values go with their own columns, and no hidden setting stops it', async () => {
  const rows = Array.from({ length: 50 }, (_, i) => { const a = random() * 10; const b = random() * 5; return [i, 100 + 3 * a - 7 * b + random() * 0.1, a, b]; });
  const data = table([column('d'), column('y'), column('a'), column('b')], [...rows.slice(30), ...rows.slice(0, 30)]);
  const options = {
    forecastCompareValueVariable: 'y', forecastCompareOrderVariable: 'd', forecastCompareModels: ['arima', 'naive'], forecastCompareHorizon: 3, forecastCompareInitialWindow: 40, forecastCompareFrequency: 1,
    arimaP: 0, arimaD: 0, arimaQ: 0, arimaSeasonalP: 0, arimaSeasonalD: 0, arimaSeasonalQ: 0,
  };
  for (const [ids, future] of [[['a', 'b'], '1 2\n8 0\n0 5'], [['b', 'a'], '2 1\n0 8\n5 0']]) {
    const { result } = await runAnalysis('forecast-comparison', data, { ...options, forecastCompareXregVariables: ids, forecastCompareFutureXreg: future });
    near(result.methods.find((method) => method.id === 'arima').forecast.mean, [89.05, 124.05, 65.05], 0.05);
  }
  // etsNmse belongs to the form of ETS alone and changes no forecast.
  await runAnalysis('forecast-comparison', data, { ...options, forecastCompareModels: ['ets', 'naive'], forecastCompareFrequency: 1, forecastCompareHorizon: 1, etsNmse: 99 });
});

test('a study without a name goes by its row in the worksheet, whatever rows are left out or put in order', async () => {
  const columns = [column('y'), column('se'), column('year'), words('name')];
  const data = table(columns, [[0.2, 0.1, 2003, null], [null, 0.1, 2001, null], [0.4, 0.2, 2002, 'Lee'], [0.3, 0.1, 2000, null], [9, 0.1, 1999, null]], { rowFilter: { expression: 'year > 1999' } });
  const options = { metaEffectVariable: 'y', metaSeVariable: 'se', metaStudyVariable: 'name', metaCumulativeOrderVariable: 'year' };
  assert.deepEqual((await runAnalysis('meta-cumulative', data, options)).result.studyLabels, ['Study 4', 'Lee', 'Study 1']);
  assert.deepEqual((await runAnalysis('meta-influence', data, options)).result.studyLabels, ['Study 1', 'Lee', 'Study 4']);
  assert.match(JSON.stringify((await runAnalysis('meta', data, options)).result.forestData), /Study 1.*Lee.*Study 4/);
});

test('new data leave no column of the data before in the settings of a model', () => {
  const dataset = ref(table([column('x'), column('w')], [[1, 2], [3, 4]]));
  const options = useAnalysisOptions(dataset);
  const refs = options.analysisOptionRefs;
  const choices = useAnalysisChoices({ ...options, ...refs, dataset, section: ref('glm'), selectedVariableId: ref('x') });
  const names = ['glmWeights', 'glmOffset', 'coxWeights', 'regressionWeights'];
  for (const name of names) refs[name].value = 'w';
  dataset.value = table([column('a'), column('b')], [[1, 2], [3, 4]]);
  choices.applyDatasetDefaults(dataset.value);
  assert.deepEqual(names.map((name) => refs[name].value), ['', '', '', '']);
});
