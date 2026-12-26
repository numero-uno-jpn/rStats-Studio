// The (i) of the settings of the generated forms, where rstats-ui's own text does not help: what the setting decides, what
// each choice is for, and what to do when unsure (docs/UI_SPECIFICATION.ja.md §61). Names, defaults and the values that are
// taken stay those of rstats-ui. One file per field of statistics, in English and Japanese: { of: ['function.setting'],
// what: [en, ja], tip, choices: { value: [en, ja] } }. The other languages are in translations/ by the English text,
// loaded when they are shown; until then rstats-ui's text is there (generated/help.js).
import { shallowReactive } from 'vue';
import advice from './generated-help/advice.js';
import common from './generated-help/common.js';
import data from './generated-help/data.js';
import distributions from './generated-help/distributions.js';
import meta from './generated-help/meta.js';
import models from './generated-help/models.js';
import roc from './generated-help/roc.js';
import series from './generated-help/series.js';
import sizes from './generated-help/sizes.js';
import tests from './generated-help/tests.js';

const FILES = {
  zh: () => import('./generated-help/translations/zh.js'),
  ko: () => import('./generated-help/translations/ko.js'),
  es: () => import('./generated-help/translations/es.js'),
  de: () => import('./generated-help/translations/de.js'),
  fr: () => import('./generated-help/translations/fr.js'),
  'pt-BR': () => import('./generated-help/translations/pt-BR.js'),
};
const loaded = shallowReactive({});
const loading = {};
/** Loads the texts of a language; what shows them is drawn again when they are there. */
export function loadGeneratedHelp(locale) {
  if (!FILES[locale]) return Promise.resolve();
  return (loading[locale] ??= FILES[locale]().then((file) => { loaded[locale] = file.default; }, () => { delete loading[locale]; }));
}

export const GENERATED_HELP = [...sizes, ...tests, ...roc, ...meta, ...models, ...series, ...data, ...distributions, ...common];
const BY_FIELD = new Map(GENERATED_HELP.flatMap((entry) => entry.of.map((field) => [field, entry])));

/** The entry for a setting (`function.setting`), that of the setting in general, or undefined. */
export const generatedHelpOf = (field) => BY_FIELD.get(field) ?? BY_FIELD.get(`*.${field.split('.')[1]}`);
export const HELP_ADVICE = advice;
const ADVICE = new Map(advice.flatMap(({ of, tip }) => of.map((field) => [field, tip])));
/** "When unsure" for a setting: that of its entry, or else of generated-help/advice.js. */
export const adviceOf = (field) => generatedHelpOf(field)?.tip ?? ADVICE.get(field) ?? ADVICE.get(`*.${field.split('.')[1]}`);
/** One of its texts ([en, ja]) in a language; undefined while that language is not loaded. */
export function helpText(texts, locale) {
  if (locale === 'en') return texts?.[0];
  if (locale === 'ja') return texts?.[1];
  if (!loaded[locale]) loadGeneratedHelp(locale);
  return loaded[locale]?.[texts?.[0]];
}
