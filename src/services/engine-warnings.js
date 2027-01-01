// The warnings of the engine in the language of the results. A result keeps them in English, and they are translated where they
// are shown, as a result is shown in any language.
import { shallowRef } from 'vue';

// The engine calls one of its locales by another name.
const TAGS = { zh: 'zh-Hans' };
const translate = shallowRef(null);
let loading;

/** Not through rstats-areas.js: the calls would be noted for the code of the analysis. */
export function loadWarningTexts() {
  loading ??= import('@numero-uno-jpn/rstats/format').then(({ translateWarning }) => { translate.value = translateWarning; }).catch((error) => {
    loading = undefined;
    console.warn('The translations of the warnings could not be loaded.', error);
  });
  return loading;
}

/** A warning in a language; as it is when the engine has no translation, or until the translations are loaded. */
export function warningText(message, locale) {
  const text = String(message);
  if (translate.value) return translate.value(text, { tag: TAGS[locale] ?? locale });
  loadWarningTexts();
  return text;
}

/** The warnings of a result (a list, or undefined), each once. */
export const warningTexts = (messages, locale) => [...new Set((messages ?? []).map((message) => warningText(message, locale)))];
