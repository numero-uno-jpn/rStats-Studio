// Tests of typed events and totals (docs/UI_SPECIFICATION.ja.md §37). tests/fixtures/event-counts.json: binom.test,
// chisq.test (for 2 × 2 also × (N − 1) / N), fisher.test, prop.trend.test and the Katz interval in R 4.5.2.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import { run } from '../src/analyses/contingency/run.js';
import { directText } from '../src/i18n/direct-entry.js';
import { createTranslator } from '../src/i18n/messages.js';
import { countsOf, emptyTable, putCells, putName, readsTypedTable } from '../src/services/count-table.js';
import { functionsOf } from '../src/services/method-references.js';
import { loadRStats } from '../src/services/rstats.js';
import { fromSummary, guessSummary, readSummary, summaryHint, summaryProblem } from '../src/services/summary-table.js';

const R = JSON.parse(readFileSync(new URL('./fixtures/event-counts.json', import.meta.url)));
const api = await loadRStats();
function all(actual, expected, message, within = 1e-8) {
  assert.equal(actual.length, expected.length, message);
  expected.forEach((value, index) => assert.ok(Math.abs(actual[index] - value) <= within * Math.max(1e-3, Math.abs(value)), `${message}[${index}] ${actual[index]} ≠ ${value}`));
}
const DEFAULTS = {
  contingencySource: 'direct', contingencyTest: 'auto', contingencyAlternative: 'two.sided', contingencyConfidence: 0.95, contingencyPrevalence: '',
  frequencyTestProportion: 0.5, frequencyTestAlternative: 'two.sided', frequencyTestConfidence: 0.95,
};
const tableOf = (rows, names = []) => names.reduce((table, name, row) => putName(table, 'rows', row, name), putCells(emptyTable('events'), rows.map((row) => row.map(String))).table);
const calculateTable = (directTable, options = {}) => {
  const settings = { ...DEFAULTS, ...options, directTable };
  return run({ api, rs: api.core, executionLocale: 'en', getOption: (key) => settings[key], t: createTranslator('en') });
};
const calculate = async (rows, options = {}, names = []) => calculateTable(tableOf(rows, names), options);
const gridOf = (text) => text.split('\n').map((line) => line.split('|'));

test('one group: the exact binomial test of R', async () => {
  const of = async (row, options) => { const { values } = await calculate([row], options); return [values.estimate, values.pValue, ...values.confInt]; };
  all(await of([12, 20], { frequencyTestProportion: 0.4, frequencyTestConfidence: 0.9 }), R.two, 'two-sided');
  all(await of([3, 25], { frequencyTestProportion: 0.3, frequencyTestAlternative: 'less' }), R.less, 'less');
  all(await of([12, 20], { frequencyTestProportion: 0.4, frequencyTestAlternative: 'greater' }), R.greater, 'greater');
  all(await of([0, 18], { frequencyTestProportion: 0.1 }), R.none, 'no event');
  await assert.rejects(calculate([[3, 9]], { frequencyTestProportion: 1 }));
});

test('two and more groups: the tests of R, on those with and without the event', async () => {
  const main = ({ values }) => [values.statistic, values.parameter, values.pValue];
  const two = await calculate([[12, 20], [5, 22]], { contingencyTest: 'n-1-chisq' });
  all(main(two), R.nMinus1, 'N − 1');
  assert.deepEqual(two.contingency.counts, [[12, 8], [5, 17]]);
  const { riskRatio, riskDifference } = two.contingency.effects;
  all([riskRatio.estimate, ...riskRatio.confInt], R.riskRatio, 'risk ratio');
  all([riskDifference.estimate], [12 / 20 - 5 / 22], 'difference');
  const fisher = (await calculate([[12, 20], [5, 22]], { contingencyTest: 'fisher' })).values;
  // R finds the odds ratio and its limits by a search that stops at about four digits.
  all([fisher.estimate, fisher.pValue, ...fisher.confInt], R.fisher, 'Fisher', 1e-3);
  const three = [[4, 30], [9, 28], [15, 31]];
  all(main(await calculate(three, { contingencyTest: 'cochran-armitage' })), R.trend, 'trend');
  all(main(await calculate(three, { contingencyTest: 'chisq' })), R.three, 'three');
});

test('the same result as the contingency table of the same people', async () => {
  const typed = await calculate([[12, 20], [5, 22]]);
  const cross = await calculateTable({ ...putCells(emptyTable('cross'), [['12', '8'], ['5', '17']]).table, groups: 'rows' });
  assert.deepEqual(typed.values, cross.values);
  assert.deepEqual(typed.contingency.effects, cross.contingency.effects);
});

test('what is missing or cannot be is told in words', async () => {
  const D = directText('en');
  const hint = (rows) => summaryHint(tableOf(rows), D, ['A', 'B', 'C']);
  assert.match(hint([]), /Type the events and the total/);
  assert.equal(hint([[3, 10], [4, '']]), 'Still to fill in for “B”: Total');
  assert.equal(hint([[3, 10], ['', 9]]), 'Still to fill in for “B”: Events');
  assert.match(hint([[3, 10], [11, 9]]), /“B” has more events/);
  assert.match(hint([[0, 0]]), /at least 1/);
  assert.match(hint([[0, 10], [0, 9]]), /nothing to compare/);
  assert.match(hint([[10, 10], [9, 9]]), /nothing to compare/);
  // 0 is a number of events; one group alone may have none, or only events.
  for (const rows of [[[0, 10]], [[10, 10]], [[0, 10], [2, 9]], [[0, 10], [9, 9]]]) assert.equal(summaryProblem(tableOf(rows)), null);
  await assert.rejects(calculate([[3, 10], [4, '']]), /Still to fill in for “Group B”: Total/);
  assert.deepEqual(putCells(emptyTable('events'), [['2.5', '10']]).problems.map(({ problem }) => problem), ['notWhole']);
  assert.deepEqual(countsOf(tableOf([[3, 10]]), (side, index) => side + index), { rows: ['rows0'], columns: ['outcome0', 'outcome1'], counts: [[3, 7]], n: 10 });
});

test('tables from papers', () => {
  const read = (text) => { const grid = gridOf(text); const { names, cells, problems } = readSummary(grid, guessSummary(grid, 'events')); return { names, cells, problems }; };
  const expected = { names: ['Drug', 'Placebo'], cells: [['12', '20'], ['5', '22']], problems: [] };
  for (const text of [
    'Group|Events|Total\nDrug|12|20\nPlacebo|5|22\nTotal|17|42',
    'Drug|12|20\nPlacebo|5|22',
    '|Drug|Placebo\nResponse|12/20 (60%)|5/22 (23%)',
    '|Drug (n = 20)|Placebo (n = 22)\nCured, n (%)|12 (60.0)|5 (22.7)',
    'Arm|N|Responders, n (%)\nDrug|20|12 (60%)\nPlacebo|22|5 (22.7%)',
    '|人数|件数|割合\nDrug|20|12|60%\nPlacebo|22|5|22.7%',
    '|Drug|Placebo\n件数|12|5\n総数|20|22',
    'Drug|12 of 20\nPlacebo|5 of 22',
    'Arm|n|%\nDrug (n=20)|12|60\nPlacebo (n=22)|5|23',
  ]) assert.deepEqual(read(text), expected, text);
  // Those without the event are not the total, and a percentage is not a number of events.
  assert.deepEqual(read('Arm|Event|No event\nDrug|12|8\nPlacebo|5|17').cells, [['12', ''], ['5', '']]);
  assert.ok(!read('Drug|60%\nPlacebo|23%').cells.flat().some(Boolean));
  assert.deepEqual(fromSummary('events', expected), tableOf([[12, 20], [5, 22]], ['Drug', 'Placebo']));
  // An interval is neither a value nor the name of a group; a dose is a name.
  const means = (text) => { const grid = gridOf(text); return readSummary(grid, guessSummary(grid)); };
  const interval = means('A|5.2 (4.1, 6.3)|20\nB|6.1 (5, 7)|22');
  assert.deepEqual([interval.names, interval.problems.length], [['A', 'B'], 2]);
  assert.deepEqual(means('5 mg|5.2 (1.1)|20\n10 mg|6.1 (1.3)|22').names, ['5 mg', '10 mg']);
});

test('the tables and the figures in every language; the literature is that of the test used', async () => {
  const record = async (...input) => JSON.parse(JSON.stringify({ section: 'contingency', options: {}, result: await calculate(...input) }));
  const one = await record([[12, 20]], { frequencyTestProportion: 0.4 }, ['Drug']);
  const [counts, main] = analysisTables(one, 'en');
  assert.deepEqual(counts.rows.map(({ name, level0 }) => [name, level0]), [['Drug (n = 20)', [12, 60]]]);
  assert.match(main.title, /^Drug: comparison with 0\.4/);
  assert.match(main.notes[0], /Exact binomial test.*two-sided/);
  const two = await record([[12, 20], [5, 22]], {}, ['Drug', 'Placebo']);
  assert.deepEqual(analysisTables(two, 'en').map(({ id }) => id), ['counts', 'test', 'effects', 'expected']);
  assert.match(analysisTables(two, 'en')[2].notes[0], /“Event”: Drug compared with Placebo/);
  assert.match(analysisTables(two, 'en')[2].notes[1], /In a case-control study use the odds ratio/);
  for (const locale of ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR']) {
    assert.equal(analysisTables(one, locale).length, 2);
    const [figure, ...more] = analysisFigures(one, locale);
    assert.deepEqual([figure.id, more.length], ['proportion', 0]);
    // The words of the axis, not their key.
    assert.doesNotMatch(figure.label + figure.payload.xLabel, /proportionOf/);
    assert.ok(analysisFigures(two, locale).some(({ id }) => id === 'ratios'), locale);
  }
  assert.equal(readsTypedTable('contingency', { contingencySource: 'direct' }), true);
  assert.deepEqual(functionsOf('contingency', { contingencyTest: 'binomial' }), ['binomTest']);
});
