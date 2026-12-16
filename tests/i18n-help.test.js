import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisRegistry } from '../src/analyses/registry.js';
import { analysisHelp, analysisHelpIds } from '../src/i18n/help/analysis.js';
import { interfaceHelp } from '../src/i18n/help/interface.js';

const locales = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const sections = ['use', 'data', 'assumptions', 'reading', 'cautions'];

test('help dictionaries contain the same keys in all eight locales', () => {
  const analysisKeys = Object.keys(analysisHelp.en).filter((key) => key !== 'label' && key !== 'sections').sort();
  const interfaceKeys = Object.keys(interfaceHelp.en).sort();
  for (const locale of locales) {
    assert.deepEqual(Object.keys(analysisHelp[locale]).filter((key) => key !== 'label' && key !== 'sections').sort(), analysisKeys, locale);
    assert.deepEqual(Object.keys(interfaceHelp[locale]).sort(), interfaceKeys, locale);
    assert.deepEqual(Object.keys(analysisHelp[locale].sections).sort(), Object.keys(analysisHelp.en.sections).sort(), locale);
  }
});

test('every registered analysis has all five help sections in all locales', () => {
  const registered = Object.keys(analysisRegistry).sort();
  assert.deepEqual([...analysisHelpIds].sort(), registered);
  for (const locale of locales) {
    for (const id of registered) {
      for (const section of sections) {
        assert.equal(typeof analysisHelp[locale][id][section], 'string', locale + ':' + id + ':' + section);
        assert.ok(analysisHelp[locale][id][section].trim().length > 0, locale + ':' + id + ':' + section);
      }
    }
  }
});
