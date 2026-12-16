import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisRegistry } from '../src/analyses/registry.js';
import { analysisHelp, analysisHelpIds } from '../src/i18n/help/analysis.js';

const locales = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const sections = ['use', 'data', 'assumptions', 'reading', 'cautions'];

test('analysis guidance covers every registered analysis in all eight locales', () => {
  const registered = Object.keys(analysisRegistry).sort();
  assert.deepEqual([...analysisHelpIds].sort(), registered);
  for (const locale of locales) {
    assert.ok(analysisHelp[locale], locale + ' dictionary');
    const purposes = registered.map((id) => analysisHelp[locale][id]?.use);
    assert.equal(new Set(purposes).size, registered.length, locale + ' must have a distinct purpose description for every analysis');
    for (const id of registered) {
      assert.ok(analysisHelp[locale][id], locale + ':' + id);
      for (const section of sections) {
        const value = analysisHelp[locale][id][section];
        assert.equal(typeof value, 'string', locale + ':' + id + ':' + section);
        assert.ok(value.trim().length > 0, locale + ':' + id + ':' + section);
      }
    }
  }
});
