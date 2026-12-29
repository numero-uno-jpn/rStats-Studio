// Tests of typed means, SDs and sizes (docs/UI_SPECIFICATION.ja.md §37). tests/fixtures/summary-means.json: four samples
// drawn in R 4.5.2, their summaries, and what t.test, oneway.test, TukeyHSD and ptukey (Games–Howell) give for the samples.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import { run } from '../src/analyses/summary-means/run.js';
import { directText } from '../src/i18n/direct-entry.js';
import { createTranslator } from '../src/i18n/messages.js';
import { createAnalysisDependencies } from '../src/services/analysis-dependencies.js';
import { readsRows } from '../src/services/analysis-rows.js';
import { emptyTable, isWhole, putCells, putName, shownSize } from '../src/services/count-table.js';
import { loadRStats } from '../src/services/rstats.js';
import { fromSummary, guessSummary, numbersIn, readSummary, summaryHint, summaryParts, summaryProblem, valuesLike } from '../src/services/summary-table.js';

const R = JSON.parse(readFileSync(new URL('./fixtures/summary-means.json', import.meta.url)));
const api = await loadRStats();
const near = (actual, expected, message = '') => assert.ok(Math.abs(actual - expected) <= 1e-8 * Math.max(1e-3, Math.abs(expected)), `${message} ${actual} ≠ ${expected}`);
const all = (actual, expected, message) => { assert.equal(actual.length, expected.length, message); expected.forEach((value, index) => near(actual[index], value, `${message}[${index}]`)); };
// effectsize finds the limits by a search that stops at about seven digits.
const interval = ({ testInfo: { effect } }, expected, message) => expected.forEach((value, index) => assert.ok(Math.abs(effect.confInt[index] - value) < 1e-7, `${message}: ${effect.confInt[index]} ≠ ${value}`));
const DEFAULTS = { method: 'welch', ttestMu: 0, ttestAlternative: 'two.sided', ttestConfidence: 0.95, anovaVarEqual: false, anovaPostHoc: 'games-howell' };
const tableOf = (rows, names = []) => names.reduce((table, name, row) => putName(table, 'rows', row, name), putCells(emptyTable('means'), rows.map((row) => row.map(String))).table);
const calculate = (rows, options = {}, names = []) => {
  const settings = { ...DEFAULTS, ...options, directTable: tableOf(rows, names) };
  return run({ api, rs: api.core, executionLocale: 'en', getOption: (key) => settings[key], t: createTranslator('en') });
};
const tested = ({ statistic, parameter, pValue, confInt }) => [statistic, parameter, pValue, ...confInt];

test('one and two groups: what R gives for the original samples', async () => {
  const [a, b] = R.groups;
  const one = await calculate([a], { ttestMu: 4.5, ttestConfidence: 0.9 });
  all(tested(one.values), R.one, 'one');
  near(one.testInfo.effect.value, R.dOne[0], 'd');
  // The interval of d: effectsize::cohens_d (noncentral t distribution) on the original samples.
  interval(one, R.dOneInterval, 'd of one group, 90 %');
  const welch = await calculate([a, b]);
  all(tested(welch.values), R.welch, 'welch');
  near(welch.testInfo.effect.value, R.d[0], 'd');
  interval(welch, R.dInterval, 'd, 95 %');
  interval(await calculate(R.groups.slice(2), { ttestConfidence: 0.99 }), R.dInterval99, 'd, 99 %');
  all(tested((await calculate([a, b], { method: 'student' })).values), R.student, 'student');
  const { values } = await calculate([a, b], { ttestAlternative: 'greater', ttestMu: -2 });
  all([values.statistic, values.pValue, values.confInt[0]], R.greater, 'greater');
  // The size of the difference, whatever difference is tested.
  near((await calculate([a, b], { ttestMu: -2 })).testInfo.effect.value, R.d[0], 'd');
});

test('three and more groups: the analyses of variance and all pairs', async () => {
  const main = ({ statistic, parameter, pValue }) => [statistic, ...parameter, pValue];
  const welch = await calculate(R.groups);
  all(main(welch.values), R.welchAnova, 'welch');
  // Pairs by the first group, as R lists them.
  const pairs = ({ pairwise }) => [...pairwise].sort((a, b) => (a.group1 + a.group2 < b.group1 + b.group2 ? -1 : 1)).map(({ pValue }) => pValue);
  all(pairs(welch), R.gamesHowell, 'Games–Howell');
  const equal = await calculate(R.groups, { anovaVarEqual: true, anovaPostHoc: 'tukey' });
  all(main(equal.values), R.anova, 'anova');
  // TukeyHSD gives its p-values to about ten digits.
  pairs(equal).forEach((p, index) => assert.ok(Math.abs(p - R.tukey[index]) < 1e-6, `Tukey ${p} ≠ ${R.tukey[index]}`));
});

test('the original data give the same as their summaries', async () => {
  const [a, b] = R.raw;
  const direct = api.core.tTest(a, b);
  all(tested((await calculate([R.groups[0], R.groups[1]])).values), tested(direct), 'raw');
  for (const n of [2, 3, 10, 11, 100000]) {
    const values = valuesLike({ mean: 5.1, sd: 1.3, n });
    assert.equal(values.length, n);
    near(api.core.mean(values), 5.1); near(api.core.sd(values), 1.3);
  }
});

test('the values made for the calculation are not in the result', async () => {
  const text = JSON.stringify([await calculate([[5, 1, 500], [6, 1, 500]]), await calculate([[5, 1, 500], [6, 1, 500], [7, 1, 500]])]);
  assert.ok(text.length < 12000, String(text.length));
});

test('what is missing or cannot be is told in words, and an empty cell is not a 0', async () => {
  const D = directText('en');
  const hint = (rows) => summaryHint(tableOf(rows), D, ['A', 'B', 'C']);
  assert.match(hint([]), /Type the mean/);
  assert.equal(hint([[5, 1, 10], [6, '', '']]), 'Still to fill in for “B”: SD, Size (n)');
  // A line left out between two groups.
  assert.match(hint([[5, 1, 10], ['', '', ''], [6, 1, 10]]), /“B”: Mean, SD, Size/);
  assert.match(hint([[5, 0, 10]]), /SD of “A”/);
  assert.match(hint([[5, -1, 10]]), /SD of “A”/);
  assert.match(hint([[5, 1, 1]]), /at least 2/);
  assert.match(hint([[5, 1, 600000], [5, 1, 600000]]), /1,000,000/);
  assert.equal(summaryProblem(tableOf([[0, 1, 10]])), null);
  await assert.rejects(calculate([[5, 1, 10], [6, '', 9]]), /Still to fill in for “Group B”: SD/);
});

test('the cells: any number for a mean, whole numbers for a size, three columns', () => {
  const { table, problems, cut } = putCells(emptyTable('means'), [['-1.5', '0.25', '1,200', '9'], ['x', '1', '2.5']]);
  assert.deepEqual(table.cells, [[-1.5, 0.25, 1200], ['', 1]]);
  assert.deepEqual(problems.map(({ problem }) => problem), ['notNumber', 'notWhole']);
  assert.ok(cut);
  assert.deepEqual(shownSize(table), { rows: 6, columns: 3 });
  assert.deepEqual(['5', '5.', '-', '-5.25'].map((text) => isWhole('means', 0, text)), [true, false, false, true]);
  assert.deepEqual([isWhole('means', 2, '5.2'), isWhole('cross', 0, '12')], [false, true]);
});

test('tables from papers', () => {
  const grid = (text) => text.split('\n').map((line) => line.split('|'));
  const read = (text) => { const source = grid(text); const { names, cells, problems } = readSummary(source, guessSummary(source)); return { names, cells, problems }; };
  const expected = { names: ['Drug', 'Placebo'], cells: [['5.2', '1.1', '20'], ['6.1', '1.3', '22']], problems: [] };
  assert.deepEqual(read('Group|N|Mean|SD\nDrug|20|5.2|1.1\nPlacebo|22|6.1|1.3\nTotal|42|5.7|1.2'), expected);
  assert.deepEqual(read('|Drug (n = 20)|Placebo (n = 22)\nAge, mean (SD)|5.2 (1.1)|6.1 ± 1.3'), expected);
  assert.deepEqual(read('|Drug|Placebo\n平均|5.2|6.1\n標準偏差|1.1|1.3\n人数|20|22'), expected);
  assert.deepEqual(read('Drug|5.2 (1.1)|20\nPlacebo|6.1 (1.3)|22'), expected);
  // A standard error is not taken for an SD.
  assert.deepEqual(read('Arm|Mean (SE)|n\nDrug|5.2 (0.2)|20\nPlacebo|6.1 (0.3)|22').cells, [['5.2', '', '20'], ['6.1', '', '22']]);
  assert.deepEqual([numbersIn('5.2 [1.1]'), numbersIn('n = 1,020'), numbersIn('5.2 (4.1, 6.3)'), numbersIn('–')], [['5.2', '1.1'], ['1,020'], null, []]);
  assert.deepEqual(fromSummary('means', expected), { ...tableOf([[5.2, 1.1, 20], [6.1, 1.3, 22]], ['Drug', 'Placebo']) });
});

test('the tables and the figure show the names and the values as typed, in every language', async () => {
  const record = async (...input) => JSON.parse(JSON.stringify({ section: 'summary-means', options: {}, result: await calculate(...input) }));
  const two = await record([[5.2, 1.1, 20], [6.1, 1.3, 22]], {}, ['Drug', 'Placebo']);
  const [summary, main, effects] = analysisTables(two, 'en');
  assert.deepEqual(summary.rows.map(({ name, n, mean, sd }) => [name, n, mean, sd]), [['Drug', 20, 5.2, 1.1], ['Placebo', 22, 6.1, 1.3]]);
  assert.match(main.columns[0].label, /\(Drug − Placebo\)/);
  assert.equal(effects.id, 'effects');
  assert.match(analysisTables(await record([[5, 1, 20]], { ttestMu: 4 }, ['Drug']), 'en')[1].title, /^Drug: comparison with 4/);
  const many = await record(R.groups);
  assert.deepEqual(analysisTables(many, 'en').map(({ id }) => id), ['summary', 'test', 'effects', 'pairs']);
  for (const item of [two, many]) for (const locale of ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR']) {
    const figures = analysisFigures(item, locale);
    assert.deepEqual(figures.map(({ id }) => id), ['means']);
    assert.equal(figures[0].payload.layers.points.length, 0);
    assert.ok(analysisTables(item, locale).length >= 3, locale);
  }
});

test('a card of typed means does not depend on the data', () => {
  const options = { contingencySource: 'direct', directTable: tableOf([[5, 1, 9]]) };
  assert.equal(createAnalysisDependencies({ section: 'summary-means', options, dataset: { id: 'd', variables: [], rows: [] } }).independent, true);
  assert.equal(readsRows('summary-means', options), false);
});

test('a mean is typed with the decimal sign of the language of the screen; a count is not', () => {
  const typed = (text, locale, column = 0) => putCells(emptyTable('means'), [[text]], 0, column, locale);
  assert.equal(typed('5,2', 'de').table.cells[0][0], 5.2);
  assert.equal(typed('-1,234', 'fr').table.cells[0][0], -1.234);
  assert.equal(typed('5.2', 'de').table.cells[0][0], 5.2);
  assert.equal(typed('1,234', 'en').table.cells[0][0], 1234);
  assert.deepEqual(typed('5,2', 'ja').problems.map(({ problem }) => problem), ['notNumber']);
  assert.deepEqual(typed('5,2', 'de', 2).problems.map(({ problem }) => problem), ['notNumber']);
  assert.deepEqual([isWhole('means', 0, '5,2', 'de'), isWhole('means', 0, '5,', 'de'), isWhole('means', 0, '5,2', 'en'), isWhole('means', 2, '5,2', 'de')], [true, false, false, false]);
});

test('a copied table far too long is read without an error, to be refused', () => {
  const grid = [['Group', 'Mean', 'SD', 'n'], ...Array.from({ length: 130000 }, () => ['A', '1', '2', '3'])];
  assert.equal(summaryParts(grid, { kind: 'means', headerRows: 1, nameColumns: 1 }).rows.length, 130000);
});
