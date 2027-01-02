// The intervals added beside tests that had none (docs/UI_SPECIFICATION.ja.md §101): of the change of paired shares, of the
// differences of Games and Howell, and of the sensitivity and the like at a cut-off. The values are those of R 4.5.2.
import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisTables, autoTablesOf } from '../src/analyses/registry.js';
import { runAnovaAnalysis } from '../src/services/anova-analysis.js';
import { contingencySettings, runContingency } from '../src/services/contingency.js';
import { pairedShares } from '../src/services/paired-share.js';
import { loadRStats } from '../src/services/rstats.js';
import { besideOf } from '../src/generated/beside.js';
import { asksLevel } from '../src/generated/run.js';
import { resultMatrix } from '../src/services/result-table.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';

const api = await loadRStats();
const { pairedPropDiffCI } = api.tests;
/** The change of the first category. `b`: in it at the first answer only, `c`: at the second only. */
const change = (b, c, rest, confLevel = 0.95) => pairedShares([[rest, b], [c, 0]], ['yes', 'no'], confLevel, pairedPropDiffCI).rows[0];
const near = (found, expected, tolerance, message) => found.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) < tolerance, `${message}: ${found} / ${expected}`));
const saved = (value) => JSON.parse(JSON.stringify(value));
const tablesOf = (record, locale = 'en') => analysisTables({ options: {}, ...saved(record) }, locale);

test('the interval of a paired difference is that of PropCIs::scoreci.mp', () => {
  // scoreci.mp(b, c, n, level) is for c − b, and stops at about 1e-7.
  const R = [
    [53, 16, 300, 0.95, -0.17754002313, -0.07133679966], [1, 0, 44, 0.95, -0.11807715351, 0.05939325013], [0, 6, 20, 0.95, 0.09053726196, 0.51897288561],
    [86, 150, 1600, 0.99, 0.01547684669, 0.0651326561], [2, 9, 15, 0.9, 0.1099309285, 0.7083392461], [3, 0, 3, 0.95, -1, 0.1229940057], [5, 5, 10, 0.99, -0.6315488815, 0.6315489411],
  ];
  for (const [b, c, n, level, low, high] of R) near(change(c, b, n - b - c, level).confInt, [low, high], 1e-6, `${b} ${c} ${n}`);
  for (const [b, c] of [[4, 0], [0, 4]]) { const { estimate, confInt: [low, high] } = change(b, c, 0); assert.ok(low <= estimate && estimate <= high && low >= -1 && high <= 1); }
});

test('the interval leaves out 0 just where McNemar’s test without correction is below the level', () => {
  for (let b = 0; b <= 14; b += 1) for (let c = 0; c <= 14; c += 1) if (b + c) {
    const { pValue } = api.tests.mcnemarTest([[20, b], [c, 9]], { correct: false });
    const { confInt: [low, high] } = change(b, c, 29);
    assert.equal(low > 0 || high < 0, pValue < 0.05, `${b} ${c}`);
  }
});

test('the tests of change show the share of every category, at the chosen level', () => {
  const two = { rows: ['yes', 'no'], columns: ['yes', 'no'], counts: [[794, 86], [150, 570]], rowName: 'before', columnName: 'after' };
  assert.equal(contingencySettings('mcnemar', two).confLevel, true);
  assert.equal(contingencySettings('kappa', two).confLevel, false);
  const result = runContingency(two, 'mcnemar', api, { confLevel: 0.9 });
  const record = { section: 'contingency', result: { kind: 'contingency', values: result.values, contingency: { ...two, ...result } } };
  for (const locale of RESULT_TABLE_LOCALES) {
    const table = tablesOf(record, locale).find(({ id }) => id === 'paired');
    assert.match(table.columns.at(-1).label, /90/, locale);
    assert.deepEqual(table.rows.map(({ name }) => name), ['yes', 'no']);
  }
  const [yes, no] = tablesOf(record).find(({ id }) => id === 'paired').rows;
  near([yes.first, yes.second, ...yes.interval], [0.55, 0.59, -0.05589509964, -0.02436003208], 1e-6, 'yes');
  near(no.interval, [-yes.interval[1], -yes.interval[0]], 1e-9, 'the other way round');
  assert.equal(runContingency(two, 'n-1-chisq', api).changes, null);
  const three = { rows: ['a', 'b', 'c'], columns: ['a', 'b', 'c'], counts: [[20, 10, 5], [3, 30, 15], [0, 5, 40]] };
  assert.equal(runContingency(three, 'stuart-maxwell', api).changes.rows.length, 3);
  assert.equal(pairedShares([[0, 0], [0, 0]], ['a', 'b'], 0.95, pairedPropDiffCI), null);
});

test('Games–Howell has the differences with simultaneous intervals', async () => {
  const rows = { setosa: [5.1, 4.9, 4.7, 4.6, 5, 5.4, 4.6, 5], versicolor: [7, 6.4, 6.9, 5.5, 6.5, 5.7, 6.3, 4.9], virginica: [6.3, 5.8, 7.1, 6.3, 6.5, 7.6, 4.9, 7.3] };
  const names = Object.keys(rows);
  const run = (postHoc, varEqual = false) => runAnovaAnalysis({ values: names.flatMap((name) => rows[name]), groups: names.flatMap((name) => rows[name].map(() => name)), levels: names, postHoc, varEqual, confLevel: 0.9 }, api.tests, undefined, api.core);
  const { pairwise, ...anova } = run('games-howell');
  const own = api.tests.gamesHowellIntervals(names.map((name) => rows[name]), { confLevel: 0.9 });
  assert.equal(pairwise.length, 3);
  for (const pair of pairwise) {
    const k = own.i.findIndex((i, at) => names[i - 1] === pair.group2 && names[own.j[at] - 1] === pair.group1);
    assert.deepEqual(pair.confInt, [own.lwr[k], own.upr[k]]);
    assert.ok(Math.abs(own.pAdj[k] - pair.pValue) < 1e-9);
    assert.equal(pair.confInt[0] > 0 || pair.confInt[1] < 0, pair.pValue < 0.1);
  }
  const table = tablesOf({ section: 'groups', result: { kind: 'anova', ...anova, pairwise } }).find(({ id }) => id === 'pairs');
  const interval = table.columns.find(({ key }) => key === 'interval');
  assert.match(interval.label, /90/);
  for (const row of table.rows) assert.ok(row.interval[0] < row.difference && row.difference < row.interval[1]);
  assert.notDeepEqual(run('tukey', true).pairwise[0].confInt, pairwise[0].confInt);
});

test('a cut-off has exact intervals, and a point between two of the curve none', () => {
  const curve = api.tests.roc({ controls: [1, 2, 2, 3, 5, 7], cases: [2, 4, 5, 5, 8, 9, 10] });
  assert.ok(asksLevel('coords') && asksLevel('mcnemarTest'));
  const at = (x, options) => besideOf('coords', api.tests.coords(curve, x, options), [], { level: 0.95, tests: api.tests }).cutoffs;
  const { rows: [row] } = at([4]);
  // binom.test(6, 7), binom.test(4, 6)
  near(row.sensitivity.confInt, [0.4212768, 0.9963897], 1e-6, 'sensitivity');
  near(row.specificity.confInt, [0.2227781, 0.9567281], 1e-6, 'specificity');
  assert.ok(at('all').rows.every(({ threshold }) => Number.isFinite(threshold)));
  const between = at([0.75], { input: 'specificity' });
  assert.deepEqual([between.rows.length, between.between], [0, 1]);
  const table = (locale) => tablesOf({ section: 'rs:coords', result: { kind: 'generated', fn: 'coords', values: {}, beside: { cutoffs: at('all') } } }, locale)[0];
  for (const locale of RESULT_TABLE_LOCALES) assert.doesNotMatch(JSON.stringify([table(locale), resultMatrix(table(locale), locale)]), /undefined|NaN|\{\w+\}/, locale);
});

test('a paired test of two columns shows them by their names, and says when only the test is corrected', () => {
  const given = [[1, 1, 0, 0, 1, null], [0, 1, 0, 1, 0, 1]];
  const values = api.tests.mcnemarTest(given[0].slice(0, 5), given[1].slice(0, 5));
  const record = { section: 'rs:mcnemarTest', result: { kind: 'generated', fn: 'mcnemarTest', values, beside: besideOf('mcnemarTest', values, given, { names: ['before', 'after'], level: 0.95, tests: api.tests }) } };
  const [table] = tablesOf(record);
  assert.deepEqual(table.columns.map(({ label }) => label).slice(1, 3), ['before', 'after']);
  assert.deepEqual(table.rows.map(({ name, first, second }) => [name, first, second]), [['0', 0.4, 0.6], ['1', 0.6, 0.4]]);
  assert.match(table.notes.join(' '), /continuity correction/);
});

test('the regression test of a funnel plot names the statistic of its model', async () => {
  const [yi, vi] = [[0.1, 0.3, 0.35, 0.65, 0.45, 0.15], [0.03, 0.05, 0.06, 0.1, 0.02, 0.04]];
  const headOf = (model, locale) => {
    const result = { kind: 'generated', fn: 'regtest', values: api.tests.regtest(yi, vi, { model }) };
    const record = { section: 'rs:regtest', result: { ...result, autoTables: autoTablesOf('rs:regtest', result, { variables: [], rows: [] }, api) } };
    return tablesOf(record, locale)[0].rows.map(({ name }) => name);
  };
  assert.ok(headOf('lm', 'ja').includes('t 値') && !headOf('lm', 'ja').includes('z 値'));
  assert.ok(headOf('rma', 'ja').includes('z 値') && !headOf('rma', 'ja').includes('t 値'));
  for (const locale of RESULT_TABLE_LOCALES) assert.notDeepEqual(headOf('lm', locale), headOf('rma', locale), locale);
});
