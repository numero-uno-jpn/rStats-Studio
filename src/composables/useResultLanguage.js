// The result language (docs/UI_SPECIFICATION.ja.md §29): the screen stays in the UI language, while the parts that go
// into a manuscript (analysis results, Table 1, chart texts, reports, copies) can be switched to English from a toggle
// on those outputs. One state for the whole app, remembered in this browser. With an English UI there is nothing to
// switch. App.vue creates it and provides it as 'resultLanguage'; outputs inject it (components/ResultLanguageToggle.vue).
import { computed, ref } from 'vue';

export const RESULT_LANGUAGE_KEY = 'rStatsStudioResultLanguage';

/** The locale of the outputs: English when chosen (and the UI is not English), otherwise the UI's. */
export function resultLocaleFor(uiLocale, mode) {
  return mode === 'en' && uiLocale !== 'en' ? 'en' : uiLocale;
}

export function useResultLanguage(uiLocale, given) {
  // Where the page may not store anything, asking for it throws already.
  const storage = () => given ?? globalThis.localStorage;
  const read = () => { try { return storage()?.getItem(RESULT_LANGUAGE_KEY) === 'en' ? 'en' : 'ui'; } catch { return 'ui'; } };
  const mode = ref(read());
  const available = computed(() => uiLocale.value !== 'en');
  const resultLocale = computed(() => resultLocaleFor(uiLocale.value, mode.value));
  function setMode(value) {
    mode.value = value === 'en' ? 'en' : 'ui';
    try { storage()?.setItem(RESULT_LANGUAGE_KEY, mode.value); } catch { /* a preference only */ }
  }
  return { mode, available, resultLocale, setMode, uiLocale };
}
