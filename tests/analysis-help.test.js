import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisHelp } from '../src/data/analysis-help.js';
import { supportedLocales } from '../src/i18n/messages.js';

const methods = [
  'descriptives', 'frequencies', 'ttests', 'anova', 'nonparametric',
  'correlation', 'regression', 'glm', 'survival', 'coxph', 'cuminc', 'bland-altman',
];

test('analysis method guidance covers all supported locales and priority workflows', () => {
  assert.deepEqual(Object.keys(analysisHelp).sort(), supportedLocales.map((locale) => locale.code).sort());
  for (const locale of supportedLocales) {
    assert.ok(analysisHelp[locale.code].label, locale.code + ' help label');
    for (const method of methods) {
      assert.ok(analysisHelp[locale.code][method], locale.code + ' ' + method + ' help');
      assert.ok(analysisHelp[locale.code][method].length > 40, locale.code + ' ' + method + ' explanation');
    }
  }
});
