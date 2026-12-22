import assert from 'node:assert/strict';
import test from 'node:test';
import { run } from '../src/analyses/correlation-regression/run.js';
import { buildLinearFormula, plainTerms } from '../src/services/linear-formula.js';
import { createSampleDataset } from '../src/data/sample.js';
import { createTranslator } from '../src/i18n/messages.js';
import { ref } from 'vue';
import * as rs from '@numero-uno-jpn/rstats';
import * as tests from '@numero-uno-jpn/rstats/tests';
import { run as runGlm } from '../src/analyses/glm/run.js';
import { useAnalysisOptions } from '../src/composables/useAnalysisOptions.js';

// The form always gives a full order of the categories; work saved before it may hold one typed by hand.
test('regression stops at an order of categories with an empty or repeated value', async () => {
  const t = createTranslator('ja');
  for (const text of ['Treatment,,Control', 'Treatment,Treatment']) {
    const options = { regressionModelType: 'linear', outcomeVariable: 'score', predictorVariable: 'age', regressionConfidence: 0.95, regressionFormula: 'v4 ~ v3 + factor(v2)', regressionNaAction: 'omit', regressionWeights: '', regressionContrasts: {}, regressionLevels: { group: text } };
    await assert.rejects(run({ executionDataset: createSampleDataset(), executionLocale: 'ja', executionSection: 'regression', getOption: (key) => options[key], locale: { value: 'ja' }, t }), { message: '因子水準は空でなく、重複しない値にしてください。' });
  }
});

test('linear regression: the chosen columns as a formula, and back', () => {
  assert.deepEqual(plainTerms('v4 ~ v3 + factor(v2)'), ['v3', 'v2']);
  assert.deepEqual(plainTerms('v4~v3 - 1'), ['v3']);
  for (const other of ['', 'v4 ~ v3 * v5', 'log(v4) ~ v3', 'v4 ~ poly(v3, 2)', 'v4 ~ v3 + v3']) assert.equal(plainTerms(other), null, other);
  assert.equal(buildLinearFormula('v4', [{ alias: 'v3' }, { alias: 'v2', category: true }], false), 'v4 ~ v3 + factor(v2) - 1');
  assert.equal(buildLinearFormula('v4', []), '');
});

test('the contrasts chosen for a category are used, also when the formula has factor()', async () => {
  const y = [18, 24, 16, 28, 21, 11, 9, 17, 14, 12, 40, 35, 30, 33, 39];
  const dataset = {
    id: 'd', name: 'd', revision: 1,
    variables: [{ id: 'y', name: 'y', type: 'number', role: 'continuous' }, { id: 'g', name: 'g', type: 'integer', role: 'nominal' }, { id: 'b', name: 'b', type: 'integer', role: 'binary' }, { id: 'o', name: 'o', type: 'text', role: 'ordinal', levels: ['lo', 'mid', 'hi'] }],
    rows: y.map((value, i) => ({ y: value, g: (i % 3) + 1, b: i % 2, o: ['lo', 'mid', 'hi'][(i * 2 + (i > 7 ? 1 : 0)) % 3] })),
  };
  const { analysisOptionRefs } = useAnalysisOptions(ref(dataset));
  const execute = (runner, executionSection, options) => runner({
    api: { tests, formatResult: () => '' }, executionDataset: dataset, executionLocale: 'en', executionSection, locale: { value: 'en' }, rs, t: createTranslator('en'),
    getOption: (key) => (key in options ? options[key] : analysisOptionRefs[key]?.value),
  });
  const near = (actual, expected) => { assert.equal(actual.length, expected.length); actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) < 1e-6, value + ' ≠ ' + expected[i])); };
  // Reference values: R 4.5.2, lm / glm with contrasts = list("factor(v2)" = "contr.sum").
  const linear = await execute(run, 'regression', { regressionModelType: 'linear', outcomeVariable: 'y', predictorVariable: '', regressionFormula: 'v1 ~ factor(v2)', regressionContrasts: { g: 'contr.sum' } });
  near(linear.values.coefficients, [23.1333333333333, -3.7333333333333, 3.8666666666667]);
  const logistic = await execute(runGlm, 'glm', { glmResponseVariable: 'b', glmFormula: 'v3 ~ factor(v2)', glmFamily: 'binomial', glmLink: 'logit', glmFactorContrast: 'contr.sum' });
  near(logistic.fit.coefficients, [-0.135155036036, -0.270310072072, 0.540620144144]);
  // The form writes an ordinal regression without factor() (its probability plot cannot read it).
  const ordinal = await execute(run, 'regression', { regressionModelType: 'ordinal', ordinalResponseVariable: 'o', ordinalPredictorVariables: ['g'], ordinalFormula: '', ordinalPlotVariable: 'g', ordinalContrasts: '{"v2":"contr.sum"}' });
  assert.deepEqual(Object.keys(ordinal.fit.coefficients), ['v21', 'v22']);
});
