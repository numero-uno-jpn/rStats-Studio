import test from 'node:test';
import assert from 'node:assert/strict';
import * as rs from '@numero-uno-jpn/rstats';
import * as tests from '@numero-uno-jpn/rstats/tests';
import { analysisTableTexts, analysisTables } from '../src/analyses/registry.js';
import { RESULT_TABLE_LOCALES, RESULT_TABLE_TEXTS } from '../src/i18n/result-tables.js';
import { compareAnalysisResults } from '../src/services/analysis-comparison.js';
import { createResultFormatter, decimalsFor, imageMatrix, resultMatrix } from '../src/services/result-table.js';
import { tableOneClipboard } from '../src/services/table-one-format.js';
import { runTTestAnalysis } from '../src/services/ttest-analysis.js';
import { createAnalysisInputSnapshot } from '../src/services/analysis-input-snapshot.js';
import { serializeReportHtml } from '../src/services/report-export.js';
import { shortNames } from '../src/services/result-names.js';
import { runAnovaAnalysis } from '../src/services/anova-analysis.js';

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
  assert.equal(f.cell(1.234e-9, 'estimate', 1e-10), '1.234e−9');
  assert.equal(f.cell(1.234e20, 'estimate', 1e19), '1.234e20');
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

const gy = [18, 24, 16, 28, 21, 11, 9, 17, 14, 12, 40, 35, 30, 33, 39];
const g = [...'aaaaabbbbbccccc'];
const gx = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14];

test('ANOVA tables hold the values of R (oneway.test, TukeyHSD, Games–Howell by ptukey)', () => {
  const anova = (input) => {
    const { sampleInfo, ...found } = runAnovaAnalysis({ values: gy, groups: g, ...input }, tests, (key) => key, rs);
    return { section: 'anova', options: { outcomeVariable: 'a', groupVariable: 'b' }, inputSnapshot: { dataset: { variables } }, result: { kind: 'anova', ...found, sampleInfo } };
  };
  const [summary, welch, howell] = analysisTables(anova({ varEqual: false, postHoc: 'games-howell' }), 'en');
  assert.deepEqual(summary.rows.map((row) => [row.name, row.n, row.mean]), [['a', 5, 21.4], ['b', 5, 12.6], ['c', 5, 35.4]]);
  near(welch.rows[0].statistic, 45.0208589608829); near(welch.rows[0].df2, 7.7042128706785); near(welch.rows[0].p, 5.61952662575051e-5);
  assert.deepEqual(howell.rows.map((row) => row.pair), ['b − a', 'c − a', 'c − b']);
  [[-8.8, -4.91168103523634, 0.025701711627715], [14, 6.99126637214491, 0.00301302388425895], [22.8, 13.9795769402572, 4.33734037794675e-5]].forEach(([difference, q, p], i) => {
    near(howell.rows[i].difference, difference); near(howell.rows[i].statistic, q); assert.ok(Math.abs(howell.rows[i].p - p) < 1e-7);
  });
  const [, classical, tukey] = analysisTables(anova({ varEqual: true, postHoc: 'tukey', values: [...gy, null], groups: [...g, 'a'] }), 'ja');
  near(classical.rows[0].statistic, 40.1457489878543); assert.equal(classical.rows[0].df2, 12);
  assert.ok(classical.notes.includes('除いた行: 1 (欠測 1、数値でない 0)'));
  [0.0128362868021632, 0.000397964690888, 3.52581602569568e-6].forEach((p, i) => assert.ok(Math.abs(tukey.rows[i].p - p) < 1e-7));
  assert.equal(analysisTables(anova({ varEqual: false, postHoc: 'none' }), 'en').length, 2);
});

const regression = (formula, options = {}, data = {}) => {
  const values = rs.lm(formula, { v1: gy, v2: g, v3: gx, ...data }, options);
  return { section: 'regression', options: {}, inputSnapshot: { dataset: { variables: [{ id: 'a', name: 'score', label: '得点' }, { id: 'b', name: 'group' }, { id: 'c', name: 'time' }] } }, result: { kind: 'regression', values, formula, confidenceInterval: tests.confint(values, { level: 0.95 }), confidenceLevel: 0.95 } };
};

test('regression tables hold the values of R (lm, confint) and name the terms', () => {
  const [table, fit] = analysisTables(regression('v1 ~ v2 * v3'), 'en');
  assert.equal(table.title, '得点: coefficients of the linear regression');
  assert.deepEqual(table.rows.map((row) => row.name), ['Intercept', 'group: b (reference: a)', 'group: c (reference: a)', 'time', 'group: b × time', 'group: c × time']);
  const reference = [
    [18.4, 4.59432016491861, 4.00494509296479, 0.00308731452974137, 8.00692573074113, 28.7930742692589],
    [-11.4, 12.1554285997839, -0.937852573968694, 0.37280424535957, -38.8974898738833, 16.0974898738833],
    [30, 18.6879045849923, 1.60531641541514, 0.142886966968663, -12.2749772146298, 72.2749772146298],
    [1, 1.38523965034534, 0.721896748877135, 0.488688196874904, -2.1336297972208, 4.1336297972208],
    [-0.3, 1.95902470065535, -0.153137425934264, 0.881668375964251, -4.73162175868611, 4.1316217586861],
    [-2, 1.95902470065535, -1.02091617289509, 0.333951414887284, -6.43162175868611, 2.4316217586861],
  ];
  reference.forEach((values, i) => { const { estimate, stdError, statistic, p, interval } = table.rows[i]; [estimate, stdError, statistic, p, ...interval].forEach((value, j) => near(value, values[j], `${i}/${j}`)); });
  const [row] = fit.rows;
  near(row.rSquared, 0.886361642393402); near(row.adjusted, 0.823229221500848); near(row.sigma, 4.38051240026654); near(row.f, 14.0397220613781);
  assert.deepEqual([row.n, row.df1, row.df2], [15, 5, 9]);
});

test('regression: no intercept, a term that cannot be estimated, other contrasts and written functions', () => {
  const [through, fit] = analysisTables(regression('v1 ~ v3 - 1'), 'en');
  near(through.rows[0].estimate, 2.52661290322581); near(through.rows[0].interval[1], 3.18404732292776); near(fit.rows[0].rSquared, 0.829148237750754);
  const [aliased] = analysisTables(regression('v1 ~ v3 + I(2*v3) + v2'), 'ja');
  assert.deepEqual(aliased.rows.map((row) => row.name), ['切片', 'time', 'I(2 * time)', 'group: b (基準: a)', 'group: c (基準: a)']);
  const cells = resultMatrix(aliased, 'ja').body[2];
  assert.deepEqual(cells, ['I(2 * time)', '推定不能', '—', '—', '—', '—']);
  // The rows after it keep their own values.
  near(aliased.rows[4].estimate, rs.lm('y ~ x + g', { y: gy, x: gx, g }).coefTable.estimate[3]);
  assert.deepEqual(analysisTables(regression('v1 ~ v2 - 1'), 'en')[0].rows.map((row) => row.name), ['group: a', 'group: b', 'group: c']);
  assert.deepEqual(analysisTables(regression('v1 ~ v2', { contrasts: { v2: 'contr.sum' } }), 'en')[0].rows.map((row) => row.name), ['Intercept', 'group: contrast 1', 'group: contrast 2']);
  assert.deepEqual(analysisTables(regression('v1 ~ v2 - 1', { contrasts: { v2: 'contr.sum' } }), 'en')[0].rows.map((row) => row.name), ['group: a', 'group: b', 'group: c']);
  const coded = regression('v1 ~ factor(v2)', {}, { v2: gy.map((_, i) => [1, 2, 3][i % 3]) });
  assert.deepEqual(analysisTables(coded, 'en')[0].rows.map((row) => row.name), ['Intercept', 'group: 2 (reference: 1)', 'group: 3 (reference: 1)']);
  assert.equal(analysisTables(regression('log(v1) ~ log(v3)'), 'en')[0].title, 'log(得点): coefficients of the linear regression');
  assert.equal(analysisTables(regression('v1 ~ log(v3)'), 'en')[0].rows[1].name, 'log(time)');
  // A category with a colon, and one that begins like another.
  const levels = { v2: gy.map((_, i) => ['a', 'b:1', 'b'][i % 3]) };
  assert.deepEqual(analysisTables(regression('v1 ~ v2 * v3', {}, levels), 'en')[0].rows.map((row) => row.name).slice(1), ['group: b (reference: a)', 'group: b:1 (reference: a)', 'time', 'group: b × time', 'group: b:1 × time']);
});

test('regression: names come from the data of the run, missing rows are counted, a perfect fit stays readable', () => {
  const record = regression('v1 ~ v3', { naAction: 'omit' }, { v3: [...gx.slice(0, 14), null] });
  const [table] = analysisTables(record, 'en', [{ id: 'z', name: 'changed since' }]);
  assert.equal(table.rows[1].name, 'time');
  assert.ok(table.notes.includes('Rows left out: 1'));
  const [perfect] = analysisTables(regression('v1 ~ v3', {}, { v1: gx.map((value) => 2 * value + 1) }), 'en');
  assert.equal(resultMatrix(perfect, 'en').body[1][1], '2.00');
  assert.deepEqual(analysisTables({ section: 'regression', result: { kind: 'ordinal-regression', values: {} } }, 'en'), []);
});

test('v1, v2, … are the positions among all columns, though a record keeps only the columns it used', () => {
  const dataset = { id: 'd', revision: 1, name: 'x', variables: ['id', 'a', 'b', 'y'].map((name) => ({ id: name, name })), rows: [{ __rowId: '1', id: 1, a: 1, b: 2, y: 3 }] };
  const inputSnapshot = createAnalysisInputSnapshot(dataset, { dependencyVersion: 2, datasetWide: false, columnIds: ['y', 'a'] });
  const names = (snapshot, text = 'v4 ~ v2') => shortNames({ section: 'regression', options: {}, inputSnapshot: snapshot }, text).map(({ short, name }) => `${short}=${name}`);
  assert.deepEqual(names(inputSnapshot), ['v2=a', 'v4=y']);
  // Saved earlier, without the positions: named when it is certain, otherwise left as they are.
  const { columnPositions: _, ...rest } = inputSnapshot.dataset;
  assert.deepEqual(names({ ...inputSnapshot, dataset: rest }), ['v2=a', 'v4=y']);
  assert.deepEqual(names({ ...inputSnapshot, dataset: rest }, 'v4 ~ 1'), []);
});

test('a report keeps the tables as text in 8 languages, escaped, before the output of rStats.js', () => {
  const record = regression('v1 ~ v2');
  record.inputSnapshot.dataset.variables[1].name = '<b>群</b>';
  const tables = analysisTableTexts(record);
  assert.deepEqual(Object.keys(tables), RESULT_TABLE_LOCALES);
  const section = { included: true, includeResult: true, sourceBlockId: 'x', snapshot: { result: { formattedByLocale: { en: 'OUTPUT', de: 'AUSGABE' }, tables: JSON.parse(JSON.stringify(tables)) } } };
  const html = serializeReportHtml({ sections: [section] }, 'de');
  assert.ok(html.includes('&lt;b&gt;群&lt;/b&gt;: b (Referenz: a)') && !html.includes('<b>群'));
  assert.ok(html.indexOf('<caption>') < html.indexOf('Ausgabe von rStats.js') && html.indexOf('Ausgabe von rStats.js') < html.indexOf('AUSGABE'));
  // Reports saved earlier, and analyses without tables, are as they were.
  delete section.snapshot.result.tables;
  assert.ok(!serializeReportHtml({ sections: [section] }, 'de').includes('<caption>'));
  assert.equal(analysisTableTexts({ section: 'descriptives', result: { values: {} } }), null);
});
