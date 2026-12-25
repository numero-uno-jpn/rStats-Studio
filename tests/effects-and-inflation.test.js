// The sizes of effects and the variance inflation factors beside the tests and models. Expected values: R (fixtures).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { analysisTables } from '../src/analyses/registry.js';
import { inflationFactors, modelInflation } from '../src/analyses/collinearity.js';
import { resultMatrix } from '../src/services/result-table.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { runAnovaAnalysis } from '../src/services/anova-analysis.js';
import { runTTestAnalysis } from '../src/services/ttest-analysis.js';
import { loadRStats } from '../src/services/rstats.js';

const expected = JSON.parse(fs.readFileSync(new URL('./fixtures/effects-and-inflation.json', import.meta.url), 'utf8'));
const { data } = expected;
const api = await loadRStats();
const { core: rs, tests } = api;
const near = (actual, values, tolerance = 1e-8) => actual.forEach((value, i) => assert.ok(Math.abs(value - values[i]) <= tolerance * Math.max(1, Math.abs(values[i])), `${value} ≠ ${values[i]}`));
const same = (found, values) => { assert.equal(found.length, values.length); near(found.map(({ value }) => value), values); };

test('the inflation factors of linear, logistic and Cox models are those of car::vif', () => {
  const lm = (formula) => modelInflation(api, tests.lm(formula, data));
  same(lm('y ~ a + b + g + h'), expected.vif.lm);
  assert.deepEqual(lm('y ~ a + b + g + h').map(({ df }) => df), [1, 1, 2, 1]);
  same(lm('y ~ a + b'), expected.vif.two);
  same(modelInflation(api, rs.glm('e ~ a + b + g', data, { family: 'binomial' })), expected.vif.glm);
  const cox = tests.coxph('Surv(s, e) ~ a + b + g', data);
  same(inflationFactors({ fit: cox, covariance: cox.var, det: rs.det }), expected.vif.cox);
});

test('no factors for one term, a product, a model without an intercept or a coefficient that cannot be estimated', () => {
  const doubled = { ...data, twice: data.a.map((value) => 2 * value) };
  for (const formula of ['y ~ a', 'y ~ g', 'y ~ a * b', 'y ~ a + b - 1', 'y ~ a + twice']) assert.equal(modelInflation(api, tests.lm(formula, doubled)), null, formula);
});

test('η², ω² and d with their intervals are those of effectsize', () => {
  const { effects } = runAnovaAnalysis({ values: data.y, groups: data.g }, tests, (key) => key, rs);
  // effectsize searches the limits only to about 1e-5.
  [expected.eta, expected.omega].forEach((values, i) => near([effects.rows[i].estimate, ...effects.rows[i].confInt], values, 1e-5));
  const of = (level) => data.y.filter((_, i) => data.g[i] === level);
  const d = (input) => { const { effect } = runTTestAnalysis(input, rs.tTest, rs); return [effect.value, ...effect.confInt]; };
  near(d({ mode: 'paired', firstValues: data.a, secondValues: data.b }), expected.d.paired, 1e-5);
  near(d({ firstValues: of('x'), secondValues: of('y'), mu: 3, alternative: 'less' }), expected.d.independent, 1e-5);
  near(d({ mode: 'oneSample', firstValues: data.y, mu: 2 }), expected.d.oneSample, 1e-5);
});

test('differences without any spread have no size of the effect, and the test is still shown', () => {
  assert.ok(!('effect' in runTTestAnalysis({ mode: 'paired', firstValues: [1, 2, 3], secondValues: [2, 3, 4] }, () => ({}), rs)));
});

test('the tables have words in every language, also after they were saved', () => {
  const found = runAnovaAnalysis({ values: data.y, groups: data.g }, tests, (key) => key, rs);
  const variables = [{ id: 'y', name: 'y' }, { id: 'g', name: 'g' }, { id: 'a', name: 'age' }];
  const model = tests.lm('v1 ~ v3 + v2', { v1: data.y, v2: data.g, v3: data.a });
  const records = [
    { section: 'anova', options: { outcomeVariable: 'y', groupVariable: 'g' }, result: { kind: 'anova', ...found } },
    { section: 'regression', options: {}, result: { kind: 'regression', values: model, formula: 'v1 ~ v3 + v2', confidenceLevel: 0.95, inflation: modelInflation(api, model) } },
  ].map((record) => JSON.parse(JSON.stringify({ ...record, inputSnapshot: { dataset: { variables, rows: [] } } })));
  for (const locale of RESULT_TABLE_LOCALES) {
    const texts = [['effects', 0], ['vif', 1]].map(([id, i]) => JSON.stringify(resultMatrix(analysisTables(records[i], locale).find((table) => table.id === id), locale)));
    texts.forEach((text) => assert.doesNotMatch(text, /undefined|NaN|\{\w+\}|vif[A-Z]|eta[A-Z]/));
    assert.match(texts[1], /age.*GVIF|GVIF.*age/);
  }
});
