import test from 'node:test';
import assert from 'node:assert/strict';
import { ref } from 'vue';
import { RESULT_LANGUAGE_KEY, resultLocaleFor, useResultLanguage } from '../src/composables/useResultLanguage.js';

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return { getItem: (key) => data[key] ?? null, setItem: (key, value) => { data[key] = String(value); }, data };
}

test('the result locale is English only when chosen with a non-English UI', () => {
  assert.equal(resultLocaleFor('ja', 'en'), 'en');
  assert.equal(resultLocaleFor('ja', 'ui'), 'ja');
  assert.equal(resultLocaleFor('en', 'en'), 'en');
  assert.equal(resultLocaleFor('de', 'other'), 'de');
});

test('one state, remembered, following the UI language; nothing to switch with an English UI', () => {
  const ui = ref('ja');
  const storage = memoryStorage();
  const state = useResultLanguage(ui, storage);
  assert.equal(state.mode.value, 'ui');
  assert.equal(state.resultLocale.value, 'ja');
  assert.equal(state.available.value, true);
  state.setMode('en');
  assert.equal(state.resultLocale.value, 'en');
  assert.equal(storage.data[RESULT_LANGUAGE_KEY], 'en');
  ui.value = 'fr';
  assert.equal(state.resultLocale.value, 'en');
  ui.value = 'en';
  assert.equal(state.available.value, false);
  assert.equal(useResultLanguage(ref('ko'), storage).resultLocale.value, 'en');
  assert.equal(useResultLanguage(ref('ko'), memoryStorage({ [RESULT_LANGUAGE_KEY]: 'nonsense' })).mode.value, 'ui');
  const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  const fallback = useResultLanguage(ref('ja'), broken);
  fallback.setMode('en');
  assert.equal(fallback.resultLocale.value, 'en');
});

test('where the page may not store anything, the outputs follow the screen', () => {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
  try {
    const state = useResultLanguage(ref('ja'));
    assert.equal(state.resultLocale.value, 'ja');
    state.setMode('en');
    assert.equal(state.resultLocale.value, 'en');
  } finally {
    if (before) Object.defineProperty(globalThis, 'localStorage', before); else delete globalThis.localStorage;
  }
});
