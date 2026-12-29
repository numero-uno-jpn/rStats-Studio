import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisTables } from '../src/analyses/registry.js';
import { run } from '../src/analyses/contingency/run.js';
import { DIRECT_TEXTS } from '../src/i18n/direct-entry.js';
import { createTranslator } from '../src/i18n/messages.js';
import { createAnalysisDependencies, isAnalysisAffected, isValidAnalysisDependencies } from '../src/services/analysis-dependencies.js';
import { analysisSignature, classifyCard } from '../src/services/analysis-signature.js';
import { CONTINGENCY_TESTS, TESTS_OF_KIND, isPairedTest } from '../src/services/contingency.js';
import { emptyTable, putCells, putName, transposed } from '../src/services/count-table.js';
import { restoreAnalysisOptions } from '../src/services/notebook.js';
import { loadRStats } from '../src/services/rstats.js';

const api = await loadRStats();
const t = createTranslator('en');
const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected)), `${message ?? ''} ${actual} ≠ ${expected}`);
const execute = (options, dataset = { variables: [], rows: [] }) => run({ api, executionDataset: dataset, executionLocale: 'en', getOption: (key) => options[key], t });

function typedTable(counts, { kind = 'cross', groups = 'rows', rows = [], columns = [] } = {}) {
  let table = putCells({ ...emptyTable(kind), groups }, counts.map((row) => row.map(String))).table;
  rows.forEach((name, i) => { table = putName(table, 'rows', i, name); });
  columns.forEach((name, i) => { table = putName(table, 'columns', i, name); });
  return table;
}
const typed = (counts, contingencyTest, options) => execute({ contingencySource: 'direct', contingencyTest, directTable: typedTable(counts, options) });
function fromData(counts, contingencyTest, rowLevels, columnLevels) {
  const rows = counts.flatMap((line, i) => line.flatMap((count, j) => Array.from({ length: count }, () => ({ outcome: rowLevels[i], arm: columnLevels[j] }))));
  const variables = [{ id: 'o', name: 'outcome', type: 'factor', role: 'ordinal', levels: rowLevels }, { id: 'a', name: 'arm', type: 'factor', role: 'ordinal', levels: columnLevels }];
  return execute({ contingencySource: 'data', contingencyRowVariable: 'o', contingencyColumnVariable: 'a', contingencyTest, contingencyPositive: rowLevels[0], contingencyDisease: columnLevels[0] }, { rows, variables });
}

test('every test gives the same for typed counts, either way round, as for the data they count', async () => {
  const levels = ['p', 'q', 'r'];
  const tables = [[[12, 3], [10, 12]], [[3, 6, 11], [17, 14, 9]], [[20, 5, 2], [8, 25, 6], [1, 4, 29]]];
  let compared = 0;
  for (const counts of tables) for (const name of CONTINGENCY_TESTS) {
    const names = [levels.slice(0, counts.length), levels.slice(0, counts[0].length)];
    let expected;
    try { expected = await fromData(counts, name, ...names); } catch { continue; }
    const kind = Object.keys(TESTS_OF_KIND).find((key) => TESTS_OF_KIND[key].includes(name));
    const asIs = await typed(counts, name, { kind, groups: 'columns' });
    assert.deepEqual(asIs.values, expected.values, name);
    assert.deepEqual(asIs.contingency.expected, expected.contingency.expected, name);
    assert.deepEqual(asIs.contingency.effects, expected.contingency.effects, name);
    if (kind === 'cross') {
      const turned = await typed(transposed({ rows: names[0], columns: names[1], counts }).counts, name, { groups: 'rows' });
      assert.deepEqual(turned.values, expected.values, name + ' turned');
      assert.deepEqual(turned.contingency.effects, expected.contingency.effects, name + ' turned');
      assert.equal(turned.contingency.expected[1][0], expected.contingency.expected[0][1]);
    }
    for (const locale of ['en', 'ja', 'de']) assert.ok(api.formatResult(asIs.values, locale), name);
    compared += 1;
  }
  assert.ok(compared >= CONTINGENCY_TESTS.length + 5, String(compared));
});

test('the example of Reactive stat, with the values of R 4.5.2', async () => {
  const options = { rows: ['A', 'B'], columns: ['cured', 'not cured'] };
  const at = async (name) => (await typed([[12, 10], [3, 12]], name, options)).values;
  const chi = await at('chisq');
  near(chi.statistic, 4.41553719008264); near(chi.pValue, 0.0356130637718903);
  near((await at('auto')).pValue, 0.0381976681369613);
  assert.equal((await at('boschloo')).pValue.toFixed(4), '0.0364');
  const { effects } = (await typed([[12, 10], [3, 12]], 'auto', options)).contingency;
  [[effects.oddsRatio, [4.8, 1.05172780848514, 21.9068087903711]], [effects.riskRatio, [2.72727272727273, 0.924671718366026, 8.04395374184173]], [effects.riskDifference, [0.345454545454545, 0.024557946877044, 0.571570544047462]]]
    .forEach(([{ estimate, confInt }, expected]) => [estimate, ...confInt].forEach((value, i) => near(value, expected[i])));
});

test('paired answers and agreement: the values of R 4.5.2 (mcnemar.test, irr::kappa2)', async () => {
  const paired = await typed([[30, 12], [5, 53]], 'mcnemar', { kind: 'paired' });
  near(paired.values.statistic, 2.88235294117647); near(paired.values.pValue, 0.0895550744136431);
  assert.equal(paired.contingency.effects, null);
  const counts = [[20, 5, 2], [8, 25, 6], [1, 4, 29]];
  const bowker = (await typed(counts, 'mcnemar', { kind: 'paired' })).values;
  near(bowker.statistic, 1.42564102564103); assert.equal(bowker.parameter, 3); near(bowker.pValue, 0.699535492367004);
  for (const [name, value, z] of [['kappa', 0.608020503542892, 8.59637494146727], ['kappa-equal', 0.663495010443258, 8.52045296909183], ['kappa-squared', 0.721957419764855, 7.22551362772279]]) {
    const { values } = await typed(counts, name, { kind: 'agreement' });
    near(values.value, value, name); near(values.statistic, z, name);
  }
});

test('an unfinished or unsuitable table is refused in words', async () => {
  await assert.rejects(typed([], 'auto'), /Type the counts/);
  await assert.rejects(typed([[3, 4]], 'auto'), /two rows and two columns/);
  await assert.rejects(typed([[3, 4], [0, 0], [1, 2]], 'auto'), /only zeros/);
  await assert.rejects(typed([[3, 0], [0, 4]], 'mcnemar', { kind: 'paired' }), /Nobody changed/);
  await assert.rejects(typed([[9, 0], [0, 0]], 'kappa', { kind: 'agreement' }), /one category/);
  await assert.rejects(typed([[200000, 1], [1, 4]], 'kappa', { kind: 'agreement' }), /100,000/);
});

test('the tables for an article keep the table as typed, with the shares of its groups', async () => {
  const options = { contingencySource: 'direct' };
  const tablesOf = async (...input) => analysisTables(JSON.parse(JSON.stringify({ section: 'contingency', options, result: await typed(...input) })), 'en');
  const [counts, main, effects, expected] = await tablesOf([[12, 10], [3, 12]], 'auto', { rows: ['A', 'B'], columns: ['cured', 'not cured'] });
  assert.equal(counts.title, 'Group × Outcome');
  assert.deepEqual(counts.rows.map((row) => row.name), ['A (n = 22)', 'B (n = 15)']);
  near(counts.rows[0].level0[1], 1200 / 22);
  assert.ok(counts.notes.includes('Count (row %)') && counts.notes.includes('Table typed by hand'));
  assert.ok(main.notes.some((note) => /Chosen automatically/.test(note)));
  assert.deepEqual(effects.rows.map((row) => row.name), ['Odds ratio', 'Risk ratio', 'Risk difference']);
  assert.equal(effects.notes[0], '“cured”: A compared with B');
  near(expected.rows[1].level0, (15 * 15) / 37);
  // An empty cell: an endless ratio, and no interval where there is none.
  const zero = (await tablesOf([[5, 0], [3, 4]], 'auto'))[2];
  assert.deepEqual([zero.rows[0].estimate, zero.rows[0].interval], [Infinity, null]);
  // Fisher's test brings its own odds ratio.
  assert.deepEqual((await tablesOf([[12, 10], [3, 12]], 'fisher'))[2].rows.map((row) => row.name), ['Risk ratio', 'Risk difference']);
  const [, kappa] = await tablesOf([[20, 5], [8, 25]], 'kappa', { kind: 'agreement' });
  assert.ok(kappa.notes.some((note) => /Same rating: 45 of 58 \(77\.6%\)/.test(note)), kappa.notes.join('|'));
});

test('a card made from a typed table does not depend on the data', () => {
  const dataset = { id: 'd', revision: 3, variables: [{ id: 'x', name: 'x', type: 'number' }], rows: [{ __rowId: 'r', x: 1 }] };
  const dependencies = createAnalysisDependencies({ section: 'contingency', options: { contingencySource: 'direct' }, dataset });
  assert.ok(isValidAnalysisDependencies(dependencies));
  assert.equal(isAnalysisAffected(dependencies, { unknown: true }, 'other'), false);
  assert.equal(analysisSignature(dataset, dependencies), analysisSignature({ ...dataset, id: 'e', rows: [] }, dependencies));
  const card = { id: 'c', datasetId: null, dependencies, signature: 'independent', status: 'latest' };
  assert.equal(classifyCard(card, { ...dataset, id: 'e' }).state, 'latest');
  assert.equal(createAnalysisDependencies({ section: 'contingency', options: { contingencySource: 'data', contingencyRowVariable: 'x', contingencyColumnVariable: 'x' }, dataset }).independent, undefined);
});

test('opening a card: older ones use the data, and only a typed one replaces the table', () => {
  const table = typedTable([[1, 2], [3, 4]]);
  const refs = () => ({ contingencySource: { value: 'direct' }, contingencyRowVariable: { value: '' }, directTable: { value: table } });
  const old = refs();
  restoreAnalysisOptions(old, { contingencyRowVariable: 'o' });
  assert.deepEqual([old.contingencySource.value, old.contingencyRowVariable.value, old.directTable.value], ['data', 'o', table]);
  const other = refs();
  restoreAnalysisOptions(other, { contingencyRowVariable: '', contingencySource: 'data', directTable: emptyTable() });
  assert.equal(other.directTable.value, table);
  const saved = typedTable([[5, 6], [7, 8]]);
  restoreAnalysisOptions(other, { contingencyRowVariable: '', contingencySource: 'direct', directTable: saved });
  assert.deepEqual(other.directTable.value, saved);
});

test('the words are there in every language and the kinds share out the tests', () => {
  for (const [key, words] of Object.entries(DIRECT_TEXTS)) assert.ok(words.length === 8 && words.every(Boolean), key);
  assert.deepEqual(new Set(Object.values(TESTS_OF_KIND).flat()), new Set(CONTINGENCY_TESTS));
  assert.ok([...TESTS_OF_KIND.paired, ...TESTS_OF_KIND.agreement].every(isPairedTest));
});

test('one number typed in the language of the screen', async () => {
  const { readDecimal } = await import('../src/services/count-table.js');
  for (const locale of ['de', 'fr', 'es', 'pt-BR']) assert.equal(readDecimal('1,5', locale), 1.5, locale);
  assert.equal(readDecimal('-0,125', 'de'), -0.125);
  assert.equal(readDecimal('1.5', 'de'), 1.5);
  assert.equal(readDecimal('1,000', 'en'), 1000);
  assert.ok(Number.isNaN(readDecimal('1,5', 'ja')));
  assert.equal(readDecimal(' ', 'de'), '');
});
