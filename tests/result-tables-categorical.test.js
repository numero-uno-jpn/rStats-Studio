// The tables of the contingency-table analysis and of the rank tests. Expected values: R 4.5.2 (stats, Exact, coin,
// DescTools, epiR, lawstat, PMCMRplus).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as rs from '@numero-uno-jpn/rstats';
import { analysisTables, analysisTableTexts } from '../src/analyses/registry.js';
import { run as contingencyRun } from '../src/analyses/contingency/run.js';
import { run as groupRun } from '../src/analyses/group-comparison/run.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { createTranslator } from '../src/i18n/messages.js';
import { compareAnalysisResults } from '../src/services/analysis-comparison.js';
import { resultMatrix } from '../src/services/result-table.js';
import { loadRStats } from '../src/services/rstats.js';

const api = await loadRStats();
const t = createTranslator('en');
const near = (actual, expected, tolerance = 1e-8) => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${actual} ≠ ${expected}`);
const saved = (record) => JSON.parse(JSON.stringify(record));
const cells = (table, locale = 'en') => resultMatrix(table, locale).body;

async function contingency(counts, contingencyTest, { rows = ['yes', 'no'], columns = ['drug', 'placebo'], ...extra } = {}) {
  const variables = [
    { id: 'o', name: 'cured', type: 'factor', role: 'ordinal', levels: rows }, { id: 'a', name: 'arm', type: 'factor', role: 'ordinal', levels: columns }];
  const data = { variables, rows: counts.flatMap((line, i) => line.flatMap((count, j) => Array.from({ length: count }, () => ({ cured: rows[i], arm: columns[j] })))) };
  data.rows.push({ cured: null, arm: columns[0] });
  const options = { contingencyRowVariable: 'o', contingencyColumnVariable: 'a', contingencyTest, ...extra };
  return { section: 'contingency', options, inputSnapshot: { dataset: { variables } }, result: await contingencyRun({ api, executionDataset: data, executionLocale: 'en', getOption: (key) => options[key], t }) };
}
const two = [[12, 5], [7, 16]];
const three = [[12, 5, 3], [7, 16, 4], [2, 6, 11]];
const abc = { rows: ['a', 'b', 'c'], columns: ['a', 'b', 'c'] };

test('contingency: counts, test and expected counts', async () => {
  const [counts, main, effects, expected] = analysisTables(await contingency(two, 'chisq'), 'en');
  near(effects.rows[0].estimate, (12 * 16) / (5 * 7));
  assert.equal(counts.title, 'cured × arm');
  assert.deepEqual(counts.columns.map((column) => column.label), ['cured', 'drug (n = 19)', 'placebo (n = 21)']);
  assert.deepEqual(cells(counts), [['yes', '12 (63.2)', '5 (23.8)'], ['no', '7 (36.8)', '16 (76.2)']]);
  assert.deepEqual(resultMatrix(counts, 'en').notes, ['Count (column %)', 'Rows left out: 1']);
  near(main.rows[0].statistic, 6.319891801114041); assert.equal(main.rows[0].df, 1); near(main.rows[0].p, 0.0119390913779123);
  [[8.075, 8.925], [10.925, 12.075]].forEach((line, i) => line.forEach((value, j) => near(expected.rows[i][`level${j}`], value)));
  assert.equal(cells(analysisTables(await contingency(two, 'chisq'), 'de')[0], 'de')[0][1], '12 (63,2)');
});

test('contingency: Fisher and Boschloo compare the columns', async () => {
  const [, fisher] = analysisTables(await contingency(two, 'fisher'), 'en');
  const [row] = fisher.rows;
  near(row.estimate, 5.22965523049642, 1e-5); near(row.interval[0], 1.16935473342543, 1e-4); near(row.interval[1], 27.3036977477771, 1e-3); near(row.p, 0.023836895850244);
  assert.equal(cells(fisher)[0][0], '5.23');
  assert.ok(fisher.notes.some((note) => note.startsWith('Odds of “yes”: drug against placebo')));
  assert.ok(fisher.notes[0].endsWith(', two-sided'));
  // An infinite odds ratio, also from a saved result.
  const open = await contingency([[5, 0], [3, 6]], 'fisher');
  for (const one of [open, saved(open)]) assert.match(cells(analysisTables(one, 'en')[1])[0].join(' '), /^∞ \[.*, ∞\] /);

  const boschloo = await contingency(two, 'boschloo');
  const [, main] = analysisTables(boschloo, 'en');
  near(main.rows[0].estimate, 0.393483709273183); near(main.rows[0].p, 0.0163410240632, 1e-7);
  assert.ok(main.notes.includes('Share of “yes”: drug − placebo'));
  // Saved while the rows were taken as the groups: the difference of the rows is not shown as that of the columns.
  const old = saved(boschloo);
  old.result.values = api.tests.boschlooTest(two);
  assert.deepEqual(analysisTables(old, 'en')[1].columns.map((column) => column.key), ['p']);
});

test('contingency: larger tables, trends and two answers of the same people', async () => {
  const main = async (...args) => analysisTables(await contingency(...args), 'en')[1];
  near((await main(three, 'chisq', abc)).rows[0].statistic, 21.031735202203);
  const fisher = await main(three, 'fisher', abc);
  near(fisher.rows[0].p, 0.000703773509969462); assert.deepEqual(fisher.columns.map((column) => column.key), ['p']);
  const lbl = await main(three, 'linear-by-linear', abc);
  near(lbl.rows[0].statistic, 3.71887388575635); assert.ok(lbl.notes.includes('cured: a < b < c') && lbl.notes.includes('arm: a < b < c'));
  const trend = await main([[12, 5, 3], [7, 16, 17]], 'cochran-armitage', { columns: ['low', 'mid', 'high'] });
  near(trend.rows[0].statistic, 10.0555793073963); assert.ok(trend.notes.includes('arm: low < mid < high'));
  const tables = analysisTables(await contingency(three, 'stuart-maxwell', abc), 'en');
  assert.deepEqual([tables.length, tables[2].id], [3, 'paired']); near(tables[1].rows[0].p, 0.953299563890215);
  const simulated = await main(three.map((line) => line.map((count) => 3 * count)), 'fisher', abc);
  assert.ok(simulated.notes.includes('p simulated with 99999 random tables'));
  const small = await main([[1, 4], [5, 30]], 'chisq');
  assert.ok(small.notes.some((note) => note.startsWith('⚠')));
});

test('contingency: diagnostic accuracy, with infinite ratios', async () => {
  const chosen = { contingencyPositive: 'yes', contingencyDisease: 'drug' };
  const [, table] = analysisTables(await contingency(two, 'accuracy', chosen), 'en');
  const reference = [
    [0.631578947368421, 0.383577923314405, 0.8371141278449], [0.761904761904762, 0.528340172345379, 0.917824124406977],
    [0.705882352941177, 0.440417281245663, 0.89686448562968], [0.695652173913043, 0.470808333991494, 0.8678971203019],
    [2.65263157894737, 1.14673591449342, 6.13607213718182], [0.483552631578947, 0.256143335412545, 0.912860555713189],
    [0.7, 0.534683714745877, 0.834372795606764], [0.475, 0.315119706634986, 0.638719864735938]];
  reference.forEach(([estimate, low, high], i) => { near(table.rows[i].estimate, estimate); near(table.rows[i].interval[0], low, 1e-6); near(table.rows[i].interval[1], high, 1e-6); });
  assert.deepEqual(cells(table)[0], ['Sensitivity', '0.632', '[0.384, 0.837]']);
  const perfect = await contingency([[9, 0], [2, 8]], 'accuracy', chosen);
  for (const one of [perfect, saved(perfect)]) assert.equal(cells(analysisTables(one, 'en')[1])[4][1], '∞');
});

const values = [18.2, 24.1, 16.7, 28.3, 21.9, 19.4, 31.5, 19.8, 27.2, 35.6, 29.9, 40.3];
const defaults = { nonparametricTwoGroupTest: 'wilcoxon', nonparametricAlternative: 'two.sided', nonparametricMu: 0, nonparametricExact: 'auto', nonparametricCorrect: 'true', nonparametricConfInt: false, nonparametricConfLevel: 0.95, nonparametricTolRoot: 1e-4, nonparametricPostHoc: 'dunn', nonparametricAdjust: 'auto', nonparametricNemenyiDist: 'Tukey' };
async function ranks(extra = {}, groups = [...'aaaaaabbbbbb'], data = values, outcome = {}) {
  const variables = [{ id: 's', name: 'score', type: 'number', role: 'continuous', ...outcome }, { id: 'g', name: 'group', type: 'factor', role: 'nominal' }];
  const options = { outcomeVariable: 's', groupVariable: 'g', ...defaults, ...extra };
  const executionDataset = { variables, rows: data.map((score, i) => ({ score, group: groups[i] })) };
  const result = await groupRun({ api, executionDataset, executionLocale: 'en', executionSection: 'nonparametric', getOption: (key) => options[key], locale: { value: 'en' }, rs, t });
  return { section: 'groups', options, inputSnapshot: { dataset: { variables } }, result };
}

test('rank tests of two groups: medians, quartiles and the test', async () => {
  const [summary, wilcoxon] = analysisTables(await ranks({ nonparametricConfInt: true }), 'en');
  [[20.65, 18.5, 23.55], [30.7, 27.875, 34.575]].forEach(([median, q1, q3], i) => { near(summary.rows[i].median, median); near(summary.rows[i].quartiles[0], q1); near(summary.rows[i].quartiles[1], q3); });
  const [row] = wilcoxon.rows;
  assert.equal(row.statistic, 4); near(row.p, 0.025974025974026); near(row.estimate, -10.05); near(row.interval[0], -17.4); near(row.interval[1], -1.6);
  assert.deepEqual(wilcoxon.columns.map((column) => column.label), ['Location shift (a − b)', '95.9% CI', 'W', 'p']);
  assert.match(wilcoxon.notes[0], /Wilcoxon.*, two-sided, exact p$/);

  const less = await ranks({ nonparametricExact: 'approximate', nonparametricAlternative: 'less', nonparametricConfInt: true });
  for (const one of [less, saved(less)]) {
    const [, table] = analysisTables(one, 'en');
    near(table.rows[0].p, 0.0153194939688516); assert.equal(table.rows[0].interval[0], -Infinity);
    assert.ok(table.notes[0].endsWith('one-sided (less than 0), p by the normal approximation, continuity correction'));
  }

  const [, munzel] = analysisTables(await ranks({ nonparametricTwoGroupTest: 'brunner-munzel', nonparametricAlternative: 'greater' }), 'en');
  const [effect] = munzel.rows;
  near(effect.estimate, 0.888888888888889); near(effect.interval[0], 0.66316031000486); near(effect.interval[1], 1.11461746777292);
  near(effect.statistic, 3.91311896062463); near(effect.df, 8.76712328767123); near(effect.p, 1 - 0.00373256344442208 / 2);
  assert.ok(munzel.notes[0].endsWith('one-sided (less than 0.5)'));
  assert.ok(munzel.notes.includes('Relative effect: P(a < b) + ½P(a = b)'));
  const apart = await ranks({ nonparametricTwoGroupTest: 'brunner-munzel' }, undefined, [1, 2, 3, 4, 5, 6, 11, 12, 13, 14, 15, 17]);
  for (const one of [apart, saved(apart)]) {
    const [, table] = analysisTables(one, 'en');
    assert.deepEqual([cells(table)[0][0], cells(table)[0][1], cells(table)[0][4]], ['1.000', '—', '—']);
    assert.ok(table.notes.some((note) => note.includes('do not overlap')));
  }
});

test('Kruskal–Wallis and the three comparisons of all pairs', async () => {
  const groups = [...'aaaabbbbcccc'];
  const cases = {
    dunn: ['|z|', ['a / b', 'a / c', 'b / c'], [[0.49029033784546, 0.623928463208525], [2.15727748652002, 0.0929521502953699], [1.66698714867456, 0.191033920611888]], 'Holm'],
    conover: ['q', ['b − a', 'c − a', 'c − b'], [[0.857492925712545, 0.820298561735546], [3.7729688731352, 0.0606690822983166], [2.91547594742265, 0.153252867680545]], 'adjusted'],
    nemenyi: ['q', ['a / b', 'a / c', 'b / c'], [[0.693375245281537, 0.875934591874526], [3.05085107923876, 0.0787037131705013], [2.35747583395722, 0.217974527443456]], 'adjusted'],
  };
  for (const [method, [label, names, reference, adjusted]] of Object.entries(cases)) {
    const [, main, pairs] = analysisTables(await ranks({ nonparametricPostHoc: method }, groups), 'en');
    near(main.rows[0].statistic, 5.11538461538461); assert.equal(main.rows[0].df, 2); near(main.rows[0].p, 0.0774833419976245);
    assert.equal(pairs.columns[1].label, label); assert.deepEqual(pairs.rows.map((row) => row.pair), names);
    reference.forEach(([statistic, p], i) => { near(pairs.rows[i].statistic, statistic); near(pairs.rows[i].p, p, 1e-6); });
    assert.ok(pairs.notes[0].includes(adjusted), pairs.notes[0]);
  }
  const unadjusted = analysisTables(await ranks({ nonparametricPostHoc: 'conover', nonparametricAdjust: 'none' }, groups), 'en')[2];
  assert.equal(unadjusted.columns[1].label, 't'); assert.ok(unadjusted.notes[0].includes('not adjusted'));
  assert.equal(analysisTables(await ranks({ nonparametricPostHoc: 'none' }, groups), 'en').length, 2);
});

test('ordered categories are explained, rows left out are counted, older results still have tables', async () => {
  const words = ['low', 'mid', 'high'];
  const record = await ranks({}, [...'aaaabbbb'], ['low', 'low', 'mid', 'high', 'mid', 'high', 'high', null], { type: 'factor', role: 'ordinal', levels: words });
  const [summary, main] = analysisTables(record, 'en');
  assert.deepEqual(summary.notes, ['Categories counted as 1 = low, 2 = mid, 3 = high']);
  assert.deepEqual(cells(summary)[0].slice(0, 2), ['a', '4']); near(summary.rows[0].median, 1.5);
  assert.ok(main.notes.includes('Rows left out: 1 (1 missing, 0 not a number)'));
  const old = saved(record);
  delete old.result.nonparametricInfo.summary; delete old.result.nonparametricInfo.outcomeLevels;
  assert.deepEqual(analysisTables(old, 'en')[0].columns.map((column) => column.key), ['name', 'n']);
  assert.equal(compareAnalysisResults(old.result, saved(record).result).equivalent, true);
});

test('both analyses have their tables in the 8 languages, without a missing word', async () => {
  const records = [await ranks({ nonparametricConfInt: true }), await ranks({}, [...'aaaabbbbcccc']), await ranks({ nonparametricTwoGroupTest: 'brunner-munzel' })];
  for (const name of ['auto', 'fisher', 'fisher-midp', 'boschloo', 'linear-by-linear', 'stuart-maxwell']) records.push(await contingency(two, name));
  records.push(await contingency(two, 'accuracy', { contingencyPositive: 'yes', contingencyDisease: 'drug' }));
  for (const record of records) {
    const texts = analysisTableTexts(record);
    assert.deepEqual(Object.keys(texts), RESULT_TABLE_LOCALES);
    assert.doesNotMatch(JSON.stringify(texts), /undefined|NaN|tableOneTest|posthoc\.|side\.|accuracy\.|\{\w+\}/);
  }
});
