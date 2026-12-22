import test from 'node:test';
import assert from 'node:assert/strict';
import * as rs from '@numero-uno-jpn/rstats';
import { analysisTables } from '../src/analyses/registry.js';
import { RESULT_TABLE_LOCALES, RESULT_TABLE_TEXTS } from '../src/i18n/result-tables.js';
import { compareAnalysisResults } from '../src/services/analysis-comparison.js';
import { createResultFormatter, decimalsFor, imageMatrix, resultMatrix } from '../src/services/result-table.js';
import { tableOneClipboard } from '../src/services/table-one-format.js';
import { runTTestAnalysis } from '../src/services/ttest-analysis.js';

const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected)), `${message ?? ''} ${actual} ≠ ${expected}`);
const variables = [{ id: 'a', name: 'score', label: '得点' }, { id: 'b', name: 'group' }, { id: 'c', name: 'later' }];
const x = [18.2, 24.1, 16.7, 28.3, 21.9, 19.4];
const y = [31.5, 19.8, 27.2, 35.6, 29.9, 40.3];

function ttest(input, groups = []) {
  const { values, ...testInfo } = runTTestAnalysis({ firstValues: x, secondValues: y, mu: 0, alternative: 'two.sided', confLevel: 0.95, ...input }, rs.tTest, rs);
  return {
    section: 'ttests', options: { outcomeVariable: 'a', groupVariable: 'b', pairedVariable: 'c' }, inputSnapshot: { dataset: { variables } },
    result: { kind: 'test', values, groups, testInfo },
  };
}
const saved = (record) => JSON.parse(JSON.stringify(record));

test('t-test tables hold the values of R (4.5.2, t.test)', () => {
  // statistic, df, p, low, high, estimate
  const cases = [
    [{ mode: 'independent', varEqual: false }, [-2.75763525620166, 8.24168082512972, 0.0240788088531506, -17.006844420767, -1.55982224589971, 21.4333333333333 - 30.7166666666667]],
    [{ mode: 'independent', varEqual: true, alternative: 'less' }, [-2.75763525620166, 10, 0.0101058273354083, -Infinity, -3.18184448743574, 21.4333333333333 - 30.7166666666667]],
    [{ mode: 'independent', varEqual: false, mu: -5, alternative: 'greater', confLevel: 0.9 }, [-1.27237389738569, 8.24168082512972, 0.881018841279497, -13.9732543993926, Infinity, 21.4333333333333 - 30.7166666666667]],
    [{ mode: 'paired' }, [-2.74688362426644, 5, 0.0404597030750682, -17.9708393601664, -0.595827306500249, -9.28333333333333]],
    [{ mode: 'oneSample', mu: 20, alternative: 'greater' }, [0.820843900854038, 5, 0.224542997496679, 17.9147154831278, Infinity, 21.4333333333333]],
  ];
  for (const [input, [statistic, df, p, low, high, estimate]] of cases) {
    const record = ttest(input, input.mode === 'independent' ? ['A', 'B'] : []);
    // A saved result has no infinity: null comes back as the open end.
    for (const one of [record, saved(record)]) {
      const [summary, main] = analysisTables(one, 'en');
      const [row] = main.rows;
      near(row.statistic, statistic); near(row.df, df); near(row.p, p); near(row.difference, estimate);
      [low, high].forEach((limit, i) => (Number.isFinite(limit) ? near(row.interval[i], limit) : assert.equal(row.interval[i], limit)));
      near(summary.rows[0].mean, 21.4333333333333); near(summary.rows[0].sd, 4.27722651570696);
      if (input.mode !== 'oneSample') { near(summary.rows[1].mean, 30.7166666666667); near(summary.rows[1].sd, 7.04994089809742); }
    }
  }
});

test('t-test tables name the columns, the direction and what was left out', () => {
  const [summary, main] = analysisTables(ttest({ mode: 'independent', varEqual: false, firstValues: [...x, null], secondValues: [...y, 'abc'] }, ['A', 'B']), 'ja');
  assert.deepEqual(summary.columns.map((column) => column.label), ['group', 'n', '平均', '標準偏差']);
  assert.equal(main.title, '得点: 平均の比較');
  assert.equal(main.columns[0].label, '平均の差 (A − B)');
  assert.deepEqual(resultMatrix(main, 'ja').notes, ['Welch の t 検定、両側', '除いた行: 2 (欠測 1、数値でない 1)']);
  const paired = analysisTables(ttest({ mode: 'paired', mu: 2 }), 'en');
  assert.equal(paired[1].columns[0].label, 'Mean of the differences (得点 − later)');
  assert.ok(paired[1].notes.includes('Difference under the null hypothesis: 2'));
});

test('a t-test saved without standard deviations still has its tables, and is not different for that', () => {
  const record = ttest({ mode: 'independent', varEqual: false }, ['A', 'B']);
  const old = saved(record);
  delete old.result.testInfo.summary;
  const [summary] = analysisTables(old, 'en');
  assert.deepEqual(summary.columns.map((column) => column.key), ['name', 'n', 'mean']);
  near(summary.rows[1].mean, 30.7166666666667);
  assert.equal(compareAnalysisResults(old.result, saved(record).result).equivalent, true);
  // The other way round, and any other new field, is a difference.
  assert.equal(compareAnalysisResults(saved(record).result, old.result).equivalent, false);
  const oldPaired = saved(ttest({ mode: 'paired' }));
  delete oldPaired.result.testInfo.summary;
  assert.deepEqual(analysisTables(oldPaired, 'en')[0].columns.map((column) => column.key), ['name', 'n']);
});

test('an analysis without tables, or a result that cannot be read, has none', () => {
  assert.deepEqual(analysisTables({ section: 'frequencies', result: { values: {} } }, 'en'), []);
  assert.deepEqual(analysisTables(null, 'en'), []);
});

test('numbers are written with the decimals of their unit, and extreme ones stay readable', () => {
  assert.equal(decimalsFor(3.366), 2);
  assert.equal(decimalsFor(0.0123), 4);
  assert.equal(decimalsFor(1234), 0);
  assert.equal(decimalsFor(1e-9), null);
  const f = createResultFormatter('en');
  assert.equal(f.cell(-10.3333, 'estimate', 1.227), '−10.33');
  assert.equal(f.cell(-0.0001, 'estimate', 1.2), '0.00');
  assert.equal(f.cell(1.234e-9, 'estimate', 1e-10), '1.23e−9');
  assert.equal(f.cell(1.234e20, 'estimate', 1e19), '1.23e20');
  assert.equal(f.cell(0, 'p'), '< 0.001');
  assert.equal(f.cell(0.0004999, 'p'), '< 0.001');
  assert.equal(f.cell(0.0496, 'p'), '0.050');
  assert.equal(f.cell(null, 'p'), '—');
  assert.equal(f.cell(NaN, 'statistic'), '—');
  assert.equal(f.cell(21.747, 'df'), '21.7');
  assert.equal(f.cell(5, 'df'), '5');
  assert.equal(f.cell([-Infinity, 1.5], 'interval', 0.5), '[−∞, 1.500]');
  const de = createResultFormatter('de');
  assert.equal(de.cell([-12.88, 7.79], 'interval', 1.2), '[−12,88; 7,79]');
  assert.equal(de.cell(0.0001, 'p'), '< 0,001');
  assert.equal(de.cell(1.5e-9, 'estimate', 1e-9), '1,50e−9');
});

test('decimal points stand below each other, and programs get a plain minus', () => {
  const table = { id: 't', title: 'T', columns: [{ key: 'name', label: 'Term', type: 'text' }, { key: 'b', label: 'b', type: 'estimate' }], rows: [{ name: 'x', b: -1234, unit: 200 }, { name: 'y', b: 0.123, unit: 0.02 }, { name: 'z', b: null }], notes: ['', 'note'] };
  const matrix = resultMatrix(table, 'en');
  assert.deepEqual(matrix.body.map((row) => row[1]), ['−1234', '0.1230', '—']);
  assert.deepEqual(matrix.pads.map((row) => row[1]), ['.0000', '', '']);
  assert.equal(tableOneClipboard(resultMatrix(table, 'en', { minus: '-' }), 'tsv'), 'Term\tb\nx\t-1234\ny\t0.1230\nz\t—\nnote');
  assert.deepEqual(imageMatrix(matrix).marked.notes, [{ mark: '', text: 'note' }]);
});

test('every word of the tables is there in the 8 languages, with the same places to fill in', () => {
  const places = (text) => [...text.matchAll(/\{\w+\}/g)].map(String).sort().join();
  for (const [key, texts] of Object.entries(RESULT_TABLE_TEXTS)) {
    assert.equal(texts.length, RESULT_TABLE_LOCALES.length, key);
    for (const text of texts) { assert.ok(text.trim(), key); assert.equal(places(text), places(texts[0]), key); }
  }
});
