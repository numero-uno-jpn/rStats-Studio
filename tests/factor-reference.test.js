// The reference category is chosen apart from the order of the categories. Expected values: the engine with the reference
// written first by hand.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ordinalProbabilitiesSpec } from '../src/charts/ordinal-regression.js';
import { coxCategories } from '../src/analyses/coxph/categories.js';
import { baseOf, modelOrder, plainOrders, readOrders, shownOrder, withOrder } from '../src/services/factor-orders.js';
import { api, column, runAnalysis, table, words } from './helpers/run-analysis.js';

const own = ['low', 'mid', 'high'];
const near = (actual, expected) => {
  assert.equal(actual.length, expected.length);
  actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) < 1e-9, `${i}: ${value} vs ${expected[i]}`));
};

test('the reference and the order are kept apart', () => {
  assert.deepEqual(withOrder({}, 'g', own, own, 'mid'), { g: { base: 'mid' } });
  assert.deepEqual(withOrder({}, 'g', ['high', 'mid', 'low'], own, 'mid'), { g: { order: ['high', 'mid', 'low'], base: 'mid' } });
  assert.deepEqual(withOrder({ g: { base: 'mid' } }, 'g', own, own, 'low'), {});
  assert.deepEqual(withOrder({}, 'g', ['mid', 'low', 'high'], own), { g: ['mid', 'low', 'high'] });
  assert.deepEqual(modelOrder({ base: 'mid' }, own), { levels: ['mid', 'low', 'high'], shown: own });
  assert.deepEqual(modelOrder({ base: 'mid' }, own, false), { levels: own, shown: null });
  assert.deepEqual(modelOrder(null, own), { levels: own, shown: null });
  // A reference that the data no longer have gives way to the first category; new categories come last.
  assert.equal(baseOf({ base: 'gone' }, own), 'low');
  assert.deepEqual(shownOrder({ order: ['high', 'low'], base: 'low' }, own), ['high', 'low', 'mid']);
  assert.deepEqual(readOrders({ g: { base: 'mid' }, h: [] }, 'list'), { g: { base: 'mid' } });
  assert.deepEqual(plainOrders({ g: { base: 'mid' }, h: { order: ['b', 'a'], base: 'a' }, k: ['x'] }), { h: ['b', 'a'], k: ['x'] });
});

const rows = Array.from({ length: 90 }, (_, i) => {
  const wave = Math.sin(i * 1.7) + Math.cos(i * 0.6);
  return [i % 3 * 1.5 + wave + 6, own[i % 3], i % 3 + 1, (i * 7 % 10 < 3 + i % 3 * 2) ? 1 : 0, 5 + (i * 13 % 11) / 3, ['c1', 'c2', 'c3'][(i * 5 + (i % 7 > 3)) % 3]];
});
const columns = [column('y'), words('g', { levels: own }), column('k', 'integer', 'nominal'), column('b', 'integer', 'nominal'), column('x'), words('o', { role: 'ordinal' })];
const data = () => table(columns, rows);
const pull = (index) => rows.map((row) => row[index]);
const frame = { y: pull(0), g: pull(1), k: pull(2), b: pull(3), x: pull(4), o: pull(5) };
const levels = { g: ['mid', 'low', 'high'] };
const linear = { outcomeVariable: 'y', predictorVariable: '' };

test('linear regression, GLM, Cox and ordinal regression compare with the chosen reference', async () => {
  const lm = await runAnalysis('regression', data(), { ...linear, regressionFormula: 'y ~ g + x', regressionLevels: { g: { base: 'mid' } } });
  near(lm.result.values.coefficients, api.core.lm('y ~ g + x', frame, { levels }).coefficients);
  assert.match(JSON.stringify(lm.tables()[0].rows), /reference: mid/);
  const glm = await runAnalysis('glm', data(), { glmResponseVariable: 'b', glmFamily: 'binomial', glmLink: 'logit', glmFormula: 'b ~ g + x', glmLevels: '{"g":{"base":"mid"}}' });
  near(glm.result.fit.coefficients, api.core.glm('b ~ g + x', frame, { family: 'binomial', levels }).coefficients);
  const cox = await runAnalysis('coxph', data(), { coxFormula: 'Surv(y, b) ~ g + x', coxEventValue: '1', coxTimeVariable: 'y', coxStatusVariable: 'b', coxLevels: { g: { base: 'mid' } } });
  near(cox.result.values.coefficients, api.tests.coxph('Surv(y, b) ~ g + x', frame, { levels }).coefficients);

  const ordinal = async (kept) => (await runAnalysis('regression', data(), { regressionModelType: 'ordinal', ordinalResponseVariable: 'o', ordinalPredictorVariables: ['g'], ordinalPlotVariable: 'g', ordinalLevels: JSON.stringify(kept) })).result;
  const [chosen, first] = [await ordinal({ g: { base: 'mid' } }), await ordinal({ g: levels.g })];
  assert.deepEqual(chosen.fit.coefficients, first.fit.coefficients);
  assert.deepEqual([...new Set(chosen.plotData.layers.curves.map(({ x }) => x))], own);
});

test('the marginal means and the effects by category keep the order; the comparisons are with the reference', async () => {
  const run = (formula, regressionLevels, more = {}) => runAnalysis('regression', data(), { ...linear, regressionFormula: formula, regressionLevels, ...more });
  const means = (await run('y ~ g + x', { g: { base: 'mid' } }, { regressionEmmEnabled: true, regressionEmmVariables: ['g'], regressionEmmByVariable: '' })).result.emm;
  assert.deepEqual(means.summary.data.g, own);
  const along = (await run('y ~ x * g', { g: { base: 'mid' } })).result.effects.products[0];
  assert.deepEqual(along.rows.map(({ at }) => at), own);
  const between = (await run('y ~ g * x', { g: { base: 'mid' } })).result.effects.products[0];
  assert.deepEqual([...new Set(between.rows.map(({ contrast }) => contrast))], ['low - mid', 'high - mid']);
  // Categories written as numbers.
  const coded = (await run('y ~ factor(k) * x', { k: { base: '2' } })).result.effects.products[0];
  assert.deepEqual([...new Set(coded.rows.map(({ contrast }) => contrast))], ['1 - 2', '3 - 2']);
  near(coded.rows.map(({ estimate }) => estimate), between.rows.map(({ estimate }) => estimate));
});

test('contrasts without a reference category take no notice of it', async () => {
  const options = { ...linear, regressionFormula: 'y ~ g', regressionContrasts: { g: 'contr.sum' } };
  const [plain, chosen] = [await runAnalysis('regression', data(), options), await runAnalysis('regression', data(), { ...options, regressionLevels: { g: { base: 'mid' } } })];
  near(chosen.result.values.coefficients, plain.result.values.coefficients);
});

test('the categories of a Cox model: covariates only', () => {
  const names = (formula) => coxCategories(columns, formula, (id) => id).map(({ id }) => id);
  assert.deepEqual(names('Surv(y, b) ~ g + x + factor(k)'), ['g', 'k']);
  assert.deepEqual(names('Surv(y, b) ~ x + strata(g)'), []);
  assert.deepEqual(names(''), []);
});

test('the figure of an ordinal model has the categories in their order, not by their letters', () => {
  const curves = own.map((x) => ({ x, prob: 0.5, category: 'a', probLabel: '' }));
  const plot = { dot: () => null };
  assert.deepEqual(ordinalProbabilitiesSpec(plot, {}, { curves, numeric: false, labels: {} }).x.domain, own);
});
