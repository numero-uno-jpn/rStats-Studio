// The (i) of the settings of the generated forms, where rstats-ui's own text does not help: what the setting decides, what
// each choice is for, and what to do when unsure (docs/UI_SPECIFICATION.ja.md §61). Names, defaults and the values that are
// taken stay those of rstats-ui. One file per field of statistics, in English and Japanese: { of: ['function.setting'],
// what: [en, ja], tip, choices: { value: [en, ja] } }. The other languages are in translations.js by the English text; a
// text that is not there yet shows rstats-ui's (generated/help.js).
import common from './generated-help/common.js';
import data from './generated-help/data.js';
import distributions from './generated-help/distributions.js';
import meta from './generated-help/meta.js';
import models from './generated-help/models.js';
import roc from './generated-help/roc.js';
import series from './generated-help/series.js';
import sizes from './generated-help/sizes.js';
import tests from './generated-help/tests.js';
import translations from './generated-help/translations.js';

const OTHERS = ['zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];

export const GENERATED_HELP = [...sizes, ...tests, ...roc, ...meta, ...models, ...series, ...data, ...distributions, ...common];
const BY_FIELD = new Map(GENERATED_HELP.flatMap((entry) => entry.of.map((field) => [field, entry])));

/** The entry for a setting (`function.setting`), that of the setting in general, or undefined. */
export const generatedHelpOf = (field) => BY_FIELD.get(field) ?? BY_FIELD.get(`*.${field.split('.')[1]}`);
/** One of its texts ([en, ja]) in a language; undefined when it is not translated. */
export const helpText = (texts, locale) => (locale === 'en' ? texts?.[0] : locale === 'ja' ? texts?.[1] : translations[texts?.[0]]?.[OTHERS.indexOf(locale)]);
