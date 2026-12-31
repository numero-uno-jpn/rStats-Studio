// The tables of generalized linear models and Cox regression. Expected values: R 4.5.2 (glm, confint, survival::coxph).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as rs from '@numero-uno-jpn/rstats';
import { analysisTables, analysisTableTexts } from '../src/analyses/registry.js';
import { run as coxRun } from '../src/analyses/coxph/run.js';
import { run as glmRun } from '../src/analyses/glm/run.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { createTranslator } from '../src/i18n/messages.js';
import { loadRStats } from '../src/services/rstats.js';
import { resultMatrix } from '../src/services/result-table.js';

const api = await loadRStats();
const t = createTranslator('en');
const near = (actual, expected, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${actual} ≠ ${expected}`);
const saved = (record) => JSON.parse(JSON.stringify(record));

const x = Array.from({ length: 16 }, (_, i) => i + 1);
const data = {
  cured: [0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1], arm: [...'abcabcabcabcabca'], dose: x, twice: x.map((value) => 2 * value),
  count: [2, 3, 6, 1, 4, 8, 2, 5, 9, 3, 7, 12, 4, 6, 15, 5],
  time: [5, 8, 12, 3, 9, 14, 7, 11, 4, 16, 6, 13, 10, 15, 2, 17], status: [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1], age: x.map((value) => (value * 7) % 11),
};
const variables = Object.keys(data).map((name) => (name === 'arm'
  ? { id: name, name, type: 'factor', role: 'nominal', levels: ['a', 'b', 'c'] } : { id: name, name, type: 'number', role: 'continuous' }));
const dataset = (extra = []) => ({ variables, rows: [...x.map((_, i) => Object.fromEntries(Object.entries(data).map(([name, values]) => [name, values[i]]))), ...extra] });

async function execute(section, run, options, extra) {
  const executionDataset = dataset(extra);
  const result = await run({ api, rs, executionDataset, executionLocale: 'en', executionOptions: options, getOption: (key) => options[key], locale: { value: 'en' }, t });
  return { section, options, inputSnapshot: { dataset: { variables } }, result };
}
const glm = (options, extra) => execute('glm', glmRun, {
  glmResponseVariable: 'cured', glmFormula: 'cured ~ arm + dose', glmFamily: 'binomial', glmLink: 'logit', glmTheta: 1, glmPower: 1, glmEpsilon: 1e-8, glmMaxit: 25,
  glmNaAction: 'omit', glmConfidence: 0.95, glmConfintTest: 'LRT', glmShowConfint: true, glmAnovaTest: 'default', ...options }, extra);
const cox = (options, extra) => execute('coxph', coxRun, {
  coxFormula: 'Surv(time, status) ~ age + arm', coxTies: 'efron', coxConfLevel: 0.95, coxRobust: false, coxZphTransform: 'km', coxZphGlobal: true, coxSurvivalConfInt: 0.95, coxSurvivalConfType: 'log', ...options }, extra);
/** Compares columns of a table with R's values: { key: [values by row] }. */
const compare = (rows, expected, tolerance) => Object.entries(expected).forEach(([key, values]) => values.forEach((value, i) => (value === undefined ? assert.equal(rows[i][key], undefined) : near(rows[i][key], value, tolerance))));

test('logistic regression: coefficients, odds ratios with profile intervals, and the fit', async () => {
  const [table, fit] = analysisTables(await glm(), 'en');
  assert.equal(table.title, 'cured: logistic regression');
  assert.deepEqual(table.columns.map((column) => column.label), ['Term', 'Estimate', 'Std. error', 'Odds ratio', '95% CI', 'z', 'p']);
  assert.deepEqual(table.rows.map((row) => row.name), ['Intercept', 'arm: b (reference: a)', 'arm: c (reference: a)', 'dose']);
  compare(table.rows, {
    estimate: [-10.1630296960743, 7.8499376967507, 7.1568298455548, 0.6931078511959], stdError: [6.121755688438, 4.7962452069727, 4.4246728362914, 0.4208495713141],
    statistic: [-1.6601495082969, 1.6366839804893, 1.6174822660004, 1.6469254062246], p: [0.0968843792723, 0.1016965178972, 0.1057742206602, 0.099573379068],
    // The exponential of the intercept is no ratio.
    ratio: [undefined, 2565.57446823, 1282.83768631, 1.99992134282],
  });
  // The roots of the profile deviance (uniroot in R); confint() of R interpolates between its steps: 1.1428, 6.4728.
  near(table.rows[3].ratioLimits[0], 1.14118520444); near(table.rows[3].ratioLimits[1], 6.47170954532);
  assert.deepEqual(resultMatrix(table, 'en').body[3].slice(3, 5), ['2.00', '[1.14, 6.47]']);
  assert.deepEqual(resultMatrix(table, 'en').body[0].slice(3, 5), ['—', '—']);
  assert.ok(table.notes.includes('Confidence intervals by profile likelihood'));
  const [row] = fit.rows;
  near(row.nullDeviance, 21.93005463285); near(row.deviance, 8.07212701057); near(row.aic, 16.07212701057);
  assert.deepEqual([row.n, row.dfNull, row.dfResidual], [16, 15, 12]);
});

test('Poisson regression has rate ratios; a link without a ratio has intervals of the coefficients', async () => {
  const [table] = analysisTables(await glm({ glmResponseVariable: 'count', glmFormula: 'count ~ arm + dose', glmFamily: 'poisson', glmLink: 'log' }), 'en');
  assert.equal(table.title, 'count: generalized linear model'); assert.equal(table.columns[3].label, 'Rate ratio');
  compare(table.rows, { estimate: [0.337840713764, 0.62742267432, 1.24620383511, 0.0743660197683], ratio: [undefined, 1.87277759606, 3.47711815772, 1.07720101021] });
  near(table.rows[3].ratioLimits[0], 1.027433897173, 1e-4); near(table.rows[3].ratioLimits[1], 1.130978176601, 1e-4);
  assert.deepEqual(resultMatrix(table, 'en').body[3].slice(3, 5), ['1.077', '[1.027, 1.131]']);

  const [gaussian] = analysisTables(await glm({ glmResponseVariable: 'count', glmFormula: 'count ~ dose', glmFamily: 'gaussian', glmLink: 'identity' }), 'en');
  assert.deepEqual(gaussian.columns.map((column) => column.key), ['name', 'estimate', 'stdError', 'limits', 'statistic', 'p']);
  assert.equal(gaussian.columns[4].label, 't');
  assert.ok(gaussian.rows[1].limits[0] < gaussian.rows[1].estimate && gaussian.rows[1].estimate < gaussian.rows[1].limits[1]);
  const [withoutLimits] = analysisTables(await glm({ glmShowConfint: false }), 'en');
  assert.ok(!withoutLimits.columns.some((column) => column.type === 'interval'));
});

test('GLM: a coefficient that cannot be estimated, no intercept, weights, offset and rows left out', async () => {
  const [aliased] = analysisTables(await glm({ glmFormula: 'cured ~ dose + twice + arm' }), 'en');
  assert.equal(resultMatrix(aliased, 'en').body[2].join('|'), ['twice', t('notEstimable'), '—', '—', '—', '—', '—'].join('|'));
  // The rows after it keep their own values.
  near(aliased.rows[3].estimate, 7.8499376967507); near(aliased.rows[4].estimate, 7.1568298455548); near(aliased.rows[1].ratioLimits[1], 6.47170954532);
  const [each] = analysisTables(await glm({ glmFormula: 'count ~ arm - 1', glmResponseVariable: 'count', glmFamily: 'poisson', glmLink: 'log' }), 'en');
  assert.deepEqual(each.rows.map((row) => [row.name, row.ratio]), [['arm: a', undefined], ['arm: b', undefined], ['arm: c', undefined]]);
  const [noted] = analysisTables(await glm({ glmResponseVariable: 'count', glmFormula: 'count ~ dose', glmFamily: 'poisson', glmLink: 'log', glmWeights: 'twice', glmOffset: 'age' }, [{ count: 3, dose: null }]), 'en');
  for (const note of ['Weights: twice', 'Offset: age', 'Rows left out: 1']) assert.ok(noted.notes.includes(note), note);
  const [, quasi] = analysisTables(await glm({ glmResponseVariable: 'count', glmFormula: 'count ~ dose', glmFamily: 'quasipoisson', glmLink: 'log' }), 'en');
  assert.ok(!quasi.columns.some((column) => column.key === 'aic'));
});

test('Cox regression: hazard ratios, events and the test of the model', async () => {
  const [table, fit] = analysisTables(await cox(), 'en');
  assert.equal(table.title, 'time / status: Cox regression');
  assert.deepEqual(table.rows.map((row) => row.name), ['age', 'arm: b (reference: a)', 'arm: c (reference: a)']);
  compare(table.rows, {
    estimate: [-0.0837371584465, -0.1180873884397, 0.6513118716288], ratio: [0.9196729525974, 0.8886183942464, 1.918055421732],
    stdError: [0.1395168532725, 0.776921354255, 0.9994005862482], statistic: [-0.6001938581779, -0.1519940053044, 0.651702511076], p: [0.5483770463857, 0.8791916637926, 0.5145931023763],
  });
  [[0.699642935588, 1.20889999272], [0.193820024048, 4.074102531304], [0.270501595184, 13.60042478987]].forEach((limits, i) => limits.forEach((limit, j) => near(table.rows[i].limits[j], limit)));
  const [row] = fit.rows;
  assert.deepEqual([row.n, row.events, row.df], [16, 13, 3]); near(row.statistic, 0.653566622783); near(row.p, 0.884067283613);
  assert.ok(fit.notes[0].includes('likelihood ratio')); assert.ok(table.notes.includes('Ties: Efron'));
});

test('Cox regression: strata, robust errors with the Wald test, and a coefficient that cannot be estimated', async () => {
  const [table, fit] = analysisTables(await cox({ coxFormula: 'Surv(time, status) ~ age + strata(arm)', coxRobust: true }, [{ time: 4, status: 1, age: null, arm: 'a' }]), 'en');
  compare(table.rows, { estimate: [-0.065567407124], stdError: [0.13565245379], statistic: [-0.48334847835], p: [0.628848323946] });
  near(table.rows[0].limits[0], 0.717888272792); near(table.rows[0].limits[1], 1.22177719591);
  for (const note of ['Stratified by arm', 'Robust standard errors', 'Rows left out: 1']) assert.ok(table.notes.includes(note), note);
  assert.ok(fit.notes[0].includes('Wald')); near(fit.rows[0].p, 0.628848323946);
  const aliased = await cox({ coxFormula: 'Surv(time, status) ~ dose + twice + arm' });
  for (const one of [aliased, saved(aliased)]) {
    const [rows] = analysisTables(one, 'en');
    assert.deepEqual(resultMatrix(rows, 'en').body[1].slice(0, 3), ['twice', t('notEstimable'), '—']);
  }
});

test('a generalized linear model says that its p values are from Wald tests, where its intervals are not', async () => {
  const said = async (settings) => analysisTables(await glm(settings), 'en').some(({ notes }) => notes?.some((note) => /p values are from Wald tests/.test(note)));
  assert.deepEqual([await said({}), await said({ glmConfintTest: 'Rao' }), await said({ glmShowConfint: false })], [true, true, false]);
});

test('both have their tables in the 8 languages, also from a saved result', async () => {
  for (const record of [await glm(), await glm({ glmConfintTest: 'Rao' }), await cox(), await cox({ coxRobust: true })]) {
    const texts = analysisTableTexts(saved(record));
    assert.deepEqual(Object.keys(texts), RESULT_TABLE_LOCALES);
    assert.doesNotMatch(JSON.stringify(texts), /undefined|NaN|ciBy\.|modelTest\.|\{\w+\}/);
  }
});
