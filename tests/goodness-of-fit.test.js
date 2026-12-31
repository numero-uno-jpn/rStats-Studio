// Goodness of fit of the shares of all categories. The expected values are those of R 4.5.2 (chisq.test):
// chisq.test(c(20, 15, 25)); chisq.test(c(20, 15, 25), p = c(2, 1, 1) / 4), with $stdres and $expected.
import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisFigures, analysisTables, formatAnalysisResult } from '../src/analyses/registry.js';
import { loadRStats } from '../src/services/rstats.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { compareAnalysisResults } from '../src/services/analysis-comparison.js';
import { notebookApp } from './helpers/notebook-app.js';

const R = { equal: { statistic: 2.5, p: 0.28650479686019, stdres: [0, -1.36930639376292, 1.36930639376292] },
  given: { statistic: 10, p: 0.00673794699908547, stdres: [-2.58198889747161, 0, 2.98142396999972] } };
const COUNTS = { a: 20, b: 15, c: 25 };
const dataset = () => ({
  id: 'd', name: 'd', variables: [{ id: 'v', name: 'kind', type: 'text', role: 'nominal' }],
  rows: [...Object.entries(COUNTS).flatMap(([level, n]) => Array(n).fill(level)), null].map((kind, i) => ({ __rowId: `r${i}`, kind })),
});
const close = (value, wanted) => assert.ok(Math.abs(value - wanted) < 1e-9, `${value} ≠ ${wanted}`);

test('equal shares and given shares, as R', async () => {
  const app = notebookApp(dataset());
  const equal = await app.run('frequencies', { frequencyVariable: 'v', frequencyGoodness: 'equal' });
  assert.ok(equal, app.error());
  close(equal.result.goodness.statistic, R.equal.statistic);
  close(equal.result.goodness.p, R.equal.p);
  const given = await app.run('frequencies', { frequencyVariable: 'v', frequencyGoodness: 'given', frequencyShares: '50, 25, 25' });
  assert.ok(given, app.error());
  close(given.result.goodness.statistic, R.given.statistic);
  close(given.result.goodness.p, R.given.p);
  given.result.goodness.stdres.forEach((value, i) => close(value, R.given.stdres[i]));
  given.result.goodness.expected.forEach((value, i) => close(value, [30, 15, 15][i]));
  for (const locale of RESULT_TABLE_LOCALES) assert.equal(analysisTables(given, locale)[0].rows.length, 3);
  assert.match(analysisTables(given, 'en')[0].notes[0], /χ² = 10\.00, df = 2, .*0\.007/);
});

test('the shares have intervals: the level and the method are chosen, and the table, the text and the figure have the same', async () => {
  const api = await loadRStats();
  const run = (settings) => notebookApp(dataset()).run('frequencies', { frequencyVariable: 'v', ...settings });
  for (const [confLevel, method] of [[0.95, 'wilson'], [0.8, 'clopper-pearson'], [0.999, 'wald']]) {
    const card = await run({ frequencyTestConfidence: confLevel, frequencyCiMethod: method });
    const { n, rows } = card.result.values;
    for (const { count, lower, upper } of rows) api.tests.binomCI(count, n, { confLevel, method }).confInt.forEach((limit, i) => close([lower, upper][i], 100 * limit));
    const [table] = analysisTables(card, 'en');
    const { label } = table.columns.at(-1);
    assert.equal(label, `${Number((100 * confLevel).toFixed(4))}% CI (%)`);
    assert.match(table.rows[0].interval, /^\[[\d.]+, [\d.]+\]$/);
    assert.match(formatAnalysisResult('frequencies', card.result, 'ja', api), /下限\s+上限/);
    const [figure] = analysisFigures(card, 'en');
    const { layers, yLabel } = await figure.payload(api);
    assert.ok(yLabel.includes(label.replace(' (%)', '')));
    assert.deepEqual(layers.bars.map(({ lower, upper }) => [lower, upper]), rows.map(({ lower, upper }) => [lower, upper]));
  }
  assert.equal(await run({ frequencyTestConfidence: 95 }), null);
  // A result from before had none: its table is as it was, and its figure has Wilson's intervals.
  const before = await run({});
  const { n, missing, rows } = before.result.values;
  before.result.values = { n, missing, rows: rows.map(({ level, count, percent }) => ({ level, count, percent })) };
  assert.deepEqual(analysisTables(before, 'en')[0].columns.map(({ key }) => key), ['name', 'count', 'percent']);
  assert.ok((await analysisFigures(before, 'en')[0].payload(api)).layers.bars.every(({ lower, upper }) => lower < upper));
});

test('the exact test adds one table, and results from before the intervals are the same when their numbers are', async () => {
  const run = (settings) => notebookApp(dataset()).run('frequencies', { frequencyVariable: 'v', ...settings });
  for (const [settings, count] of [[{}, 1], [{ frequencyTestLevel: 'a' }, 2]]) {
    const { result } = await run(settings);
    const card = await run(settings);
    assert.equal(analysisTables(card, 'en').length, count);
    const before = structuredClone(JSON.parse(JSON.stringify(result)));
    before.values = { n: result.values.n, missing: result.values.missing, rows: result.values.rows.map(({ level, count: n, percent }) => ({ level, count: n, percent })) };
    before.formattedByLocale = { en: 'without intervals' };
    before.code = { js: '' };
    assert.equal(compareAnalysisResults(before, result).equivalent, true);
    before.values.rows[0].count += 1;
    assert.deepEqual(compareAnalysisResults(before, result).differences.map(({ path }) => path), ['result.values.rows[0].count']);
    // Between two results with intervals another method is a difference.
    const other = await run({ ...settings, frequencyCiMethod: 'wald' });
    assert.equal(compareAnalysisResults(result, other.result).equivalent, false);
  }
});

test('the code names the categories of each interval, and leaves none out', async () => {
  const names = Array.from({ length: 11 }, (_, i) => `k${i + 1}`);
  const values = [...names.flatMap((name, i) => Array.from({ length: i + 1 }, () => name)), 'same\nas k1'];
  const data = { id: 'k', name: 'k', variables: [{ id: 'v', name: 'v', type: 'text', role: 'nominal' }], rows: values.map((v, i) => ({ __rowId: `r${i}`, v })) };
  const { result } = await notebookApp(data).run('frequencies', { frequencyVariable: 'v' });
  for (const code of [result.code.js, result.code.r.code]) {
    for (const name of names) assert.ok(code.includes(`"${name}"`), name);
    assert.ok(code.includes('"k1", "same\\nas k1"'));
    assert.doesNotMatch(code, /not shown/);
  }
  assert.equal(result.code.js.match(/= binomCI\(/g).length, 11);
});

test('shares that are missing or not positive are asked for; without the test the result is as before', async () => {
  for (const shares of ['', '1, 2', '1, 0, 2']) {
    const app = notebookApp(dataset());
    assert.equal(await app.run('frequencies', { frequencyVariable: 'v', frequencyGoodness: 'given', frequencyShares: shares }), null);
    assert.match(app.error(), /greater than 0/);
  }
  const plain = await notebookApp(dataset()).run('frequencies', { frequencyVariable: 'v' });
  assert.equal(plain.result.goodness, undefined);
  assert.deepEqual(analysisTables(plain, 'en').map(({ id }) => id), ['frequencies']);
});
