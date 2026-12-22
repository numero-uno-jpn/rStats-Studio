import assert from 'node:assert/strict';
import test from 'node:test';
import { run } from '../src/analyses/correlation-regression/run.js';
import { buildLinearFormula, plainTerms } from '../src/services/linear-formula.js';
import { createSampleDataset } from '../src/data/sample.js';
import { createTranslator } from '../src/i18n/messages.js';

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
