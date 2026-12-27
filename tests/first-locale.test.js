import assert from 'node:assert/strict';
import test from 'node:test';
import { firstLocale } from '../src/i18n/first-locale.js';

test('the first language: the chosen one, else the first of the browser that the app has, else English', () => {
  assert.equal(firstLocale(null, ['ja-JP', 'ja', 'en']), 'ja');
  assert.equal(firstLocale(null, ['zh-CN']), 'zh');
  assert.equal(firstLocale(null, ['pt-PT', 'en']), 'pt-BR');
  assert.equal(firstLocale(null, ['it', 'fr-CA', 'en']), 'fr');
  assert.equal(firstLocale(null, ['it-IT']), 'en');
  assert.equal(firstLocale(null, undefined), 'en');
  assert.equal(firstLocale('en', ['ja-JP']), 'en');
  assert.equal(firstLocale('xx', ['de']), 'de');
});
