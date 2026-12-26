// The words that explain the settings (components/fields): what a setting decides (field.<help>), what to do when unsure
// (field.<help>.tip), the names of the choices (choice.<set>.<value>) and what each means (….note). One file per group of
// analyses: { key: [en, ja, zh, ko, es, de, fr, pt-BR] }. tests/option-texts.test.js finds what is missing.
import advice from './advice.js';
import common from './common.js';
import generated from './generated.js';
import glm from './glm.js';
import meta from './meta.js';
import multivariate from './multivariate.js';
import networkMeta from './network-meta.js';
import did from './did.js';
import propensity from './propensity.js';
import qualityControl from './quality-control.js';
import regression from './regression.js';
import tests from './tests.js';
import timeSeries from './time-series.js';

export const OPTION_LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
export const OPTION_TEXT_FILES = { did, generated, glm, meta, multivariate, networkMeta, propensity, qualityControl, regression, tests, timeSeries };
export const OPTION_TEXTS = Object.fromEntries(OPTION_LOCALES.map((locale, index) => [locale, {
  ...common[locale],
  ...Object.fromEntries(Object.entries(advice).map(([key, words]) => [key, words[index]])),
  ...Object.fromEntries(Object.values(OPTION_TEXT_FILES).flatMap((rows) => Object.entries(rows).map(([key, words]) => [key, words[index]]))),
}]));

/** (key, values) => words, or undefined when there are none. */
export function optionText(locale) {
  return (key, values = null) => {
    const words = OPTION_TEXTS[locale]?.[key] ?? OPTION_TEXTS.en[key];
    return words === undefined || !values ? words : words.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  };
}
