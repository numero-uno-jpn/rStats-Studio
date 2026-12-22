import assert from 'node:assert/strict';
import test from 'node:test';
import { run } from '../src/analyses/correlation-regression/run.js';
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
