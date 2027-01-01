// The Cochran–Mantel–Haenszel test, the tests of signs and signed ranks, and the log-rank test for trend, against R.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisTables, autoTablesOf, formatAnalysisResult } from '../src/analyses/registry.js';
import { run as contingency } from '../src/analyses/contingency/run.js';
import { run as survival } from '../src/analyses/survival/run.js';
import { run as ttests } from '../src/analyses/ttests/run.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { unusableColumns } from '../src/services/analysis-dependencies.js';
import { loadRStats } from '../src/services/rstats.js';
import { signedTests } from '../src/services/signed-tests.js';
import { notebookApp } from './helpers/notebook-app.js';

const api = await loadRStats();
const expected = JSON.parse(readFileSync(new URL('./fixtures/strata-signs-trend.json', import.meta.url), 'utf8'));
const names = Object.keys(expected.data);
const rows = expected.data.time.map((_, i) => Object.fromEntries(names.map((name) => [name, expected.data[name][i]])));
const isNumber = (name) => typeof rows[0][name] === 'number';
const variables = names.map((name) => ({ id: name, name, type: isNumber(name) ? 'number' : 'text', role: isNumber(name) ? 'continuous' : 'nominal', ...(name === 'arm3' ? { role: 'ordinal', levels: ['low', 'mid', 'high'] } : {}) }));
const { analysisOptionDefaults } = notebookApp().options;
async function calculate(section, run, options, data = rows) {
  const all = { ...analysisOptionDefaults, ...options };
  const dataset = { variables, rows: data };
  const result = await run({ api, rs: api.core, executionDataset: dataset, executionSection: section, executionLocale: 'en', executionOptions: all, getOption: (key) => all[key], locale: { value: 'en' }, t: createTranslator('en') });
  return { section, options: all, inputSnapshot: { dataset }, result };
}
const close = (values, list, tolerance = 1e-9) => values.forEach((value, i) => assert.ok(Math.abs(value - list[i]) < tolerance * Math.max(1, Math.abs(list[i])), `${i}: ${value} ≠ ${list[i]}`));
const tested = ({ statistic, df, p }) => [statistic, df, p];
const table = (options, data) => calculate('contingency', contingency, { contingencyRowVariable: 'ok', contingencyColumnVariable: 'drug', contingencyTest: 'chisq', ...options }, data);
const ofStrata = (record) => record.result.contingency.strata;

test('two by two within strata: the test, the common ratio, each ratio and whether they differ', async () => {
  for (const [by, key] of [['site', 'two'], ['site2', 'two2']]) {
    const strata = ofStrata(await table({ contingencyStrataVariable: by }));
    const wanted = expected[key];
    assert.equal(strata.n, wanted.n);
    assert.equal(strata.left, 1);
    close(tested(strata.test), wanted.cmh);
    close([strata.common.estimate, ...strata.common.confInt], wanted.common);
    close([strata.crude.estimate, ...strata.crude.confInt], wanted.crude);
    strata.levels.filter(({ none }) => !none).forEach(({ estimate, confInt }, i) => close([estimate, ...confInt], wanted.levels[i]));
    close(tested(strata.homogeneity), wanted.same, 1e-6);
  }
  // One level has a single row, another one group only.
  const { levels, single } = ofStrata(await table({ contingencyStrataVariable: 'site2' }));
  assert.equal(single, 1);
  assert.deepEqual(levels.filter(({ none }) => none).map(({ level }) => level), ['D', 'E']);
});

test('a larger table has the test alone; tests of the same people, no strata and a typed table have none', async () => {
  const strata = ofStrata(await table({ contingencyRowVariable: 'grade', contingencyColumnVariable: 'arm3', contingencyStrataVariable: 'site' }));
  close(tested(strata.test), expected.big);
  assert.equal(strata.common, undefined);
  assert.equal(ofStrata(await table({})), undefined);
  await assert.rejects(table({ contingencyStrataVariable: 'ok' }), /use the same column/);
  assert.equal(ofStrata(await table({ contingencyRowVariable: 'site', contingencyColumnVariable: 'site2', contingencyTest: 'kappa', contingencyStrataVariable: 'grade' })), undefined);
  await assert.rejects(table({ contingencyStrataVariable: 'site' }, rows.map((row) => ({ ...row, site: 'A' }))), /at least two levels/);
  const lost = (contingencyTest) => unusableColumns('contingency', { contingencyRowVariable: 'ok', contingencyColumnVariable: 'drug', contingencyTest, contingencyStrataVariable: 'gone' }, { variables, rows }).length;
  assert.deepEqual([lost('chisq'), lost('kappa')], [1, 0]);
});

test('signed ranks and signs of the differences', async () => {
  const signs = ({ wilcoxon, sign, positive, negative }) => [wilcoxon.statistic, wilcoxon.p, positive, positive + negative, sign.p];
  const paired = (ttestAlternative) => calculate('ttests', ttests, { ttestMode: 'paired', outcomeVariable: 'before', pairedVariable: 'after', ttestSignedTests: true, ttestAlternative });
  for (const [i, alternative] of ['two.sided', 'less', 'greater'].entries()) close(signs((await paired(alternative)).result.testInfo.signed), expected.paired[i]);
  const { signed } = (await paired('two.sided')).result.testInfo;
  assert.deepEqual([signed.n, signed.wilcoxon.exact], [159, false]);
  assert.ok(signed.ties >= 4);
  close(signs((await calculate('ttests', ttests, { ttestMode: 'oneSample', outcomeVariable: 'before', ttestMu: 50, ttestSignedTests: true })).result.testInfo.signed), expected.oneSample);
  const small = signedTests({ first: [1.1, 2.3, -0.4, 3.2, 1.9, 0.8, -1.5, 2.7, 0] }, api.tests);
  assert.deepEqual([small.positive, small.negative], expected.small.slice(2, 3).concat(expected.small[3] - expected.small[2]));
  // The exact test with a zero: coin's wilcoxsign_test(distribution = "exact", zero.method = "Pratt").
  close([small.wilcoxon.p, small.sign.p], [0.0859375, expected.small[4]]);
  close(signs(signedTests({ first: [1.1, 2.3, -0.4, 3.2, 1.9, 0.8, -1.5, 2.7] }, api.tests)), expected.small);
  assert.deepEqual([small.ties, small.wilcoxon.exact], [1, true]);
  // 0.3 − 0.1 is 0.2, whatever the last binary digit says.
  assert.equal(signedTests({ first: [0.3, 1], second: [0.1, 2], mu: 0.2 }, api.tests).ties, 1);
  assert.equal(signedTests({ first: [1, 1], second: [1, 1] }, api.tests).sign, null);
});

test('the trend of survival follows the order of the groups', async () => {
  const curves = (options) => calculate('survival', survival, { survivalTimeVariable: 'time', survivalStatusVariable: 'event', survivalEventValue: '1', survivalGroupVariable: 'arm3', survivalTrend: true, ...options });
  const record = await curves({});
  // Without ties it is the score test of a Cox model on the scores 1, 2, 3.
  close([record.result.trend.statistic, record.result.trend.p], expected.trend);
  assert.deepEqual(record.result.trend.order, ['low', 'mid', 'high']);
  const { trend } = (await curves({ survivalTimeVariable: 'time2' })).result;
  close([trend.statistic, trend.p], expected.trendTies);
  assert.match(formatAnalysisResult('survival', record.result, 'en', api), /trend \(low < mid < high\)/);
  assert.equal((await curves({ survivalTrend: false })).result.trend, undefined);
  assert.equal((await curves({ survivalGroupVariable: 'drug' })).result.trend, undefined);
});

test('the tables read in eight languages from a saved record', async () => {
  const saved = await Promise.all([
    table({ contingencyStrataVariable: 'site2' }), table({ contingencyRowVariable: 'grade', contingencyColumnVariable: 'arm3', contingencyStrataVariable: 'site' }),
    calculate('ttests', ttests, { ttestMode: 'paired', outcomeVariable: 'before', pairedVariable: 'after', ttestSignedTests: true }).then((record) => ({ ...record, section: 'repeated', options: { ...record.options, repeatedVariables: ['before', 'after'] } })),
  ]);
  for (const locale of RESULT_TABLE_LOCALES) {
    const shown = saved.map((record) => analysisTables(JSON.parse(JSON.stringify(record)), locale));
    assert.deepEqual(shown.map((list) => list.map(({ id }) => id)), [['counts', 'test', 'effects', 'strata', 'strataTests', 'expected'], ['counts', 'test', 'strata', 'expected'], ['summary', 'test', 'effects', 'signed']]);
    assert.doesNotMatch(JSON.stringify(shown.map((list) => list.filter(({ id }) => /^(strata|signed)/.test(id)))), /undefined|NaN|\{\w+\}/);
  }
});

test('the tables of survival curves have a name of their own and no head of the engine', async () => {
  const record = await calculate('survival', survival, { survivalTimeVariable: 'time', survivalStatusVariable: 'event', survivalEventValue: '1', survivalGroupVariable: 'arm3' });
  const autoTables = JSON.parse(JSON.stringify(autoTablesOf('survival', record.result, record.inputSnapshot.dataset, api)));
  for (const locale of RESULT_TABLE_LOCALES) {
    const tables = analysisTables({ ...record, result: { ...record.result, autoTables } }, locale);
    assert.ok(tables.some(({ title }) => title === createTranslator(locale)('survivalComparison')), locale);
    assert.deepEqual(tables.filter(({ title }) => / \(2\)$/.test(title)), [], locale);
    const heads = tables.flatMap(({ columns }) => columns.map(({ label }) => label));
    assert.deepEqual(heads.filter((label) => /rmean|\^2|[LU]CL/.test(label)), [], locale);
  }
});
