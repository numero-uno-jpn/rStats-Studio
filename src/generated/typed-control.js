// rstats-ui gives the words that a setting takes (`choices`), but for many not whether they are all it takes. Whether there is
// a number, or nothing, beside them is read from the type definitions of rStats.js (typed-choices.js), so that it can be
// chosen, or typed as a number.
import { TYPED_NUMBERS, TYPED_WORDS, TYPED_WORDS_OR_NUMBER } from './typed-choices.js';

const EMM_ADJUST = ['tukey', 'sidak', 'bonferroni', 'holm', 'hochberg', 'hommel', 'BH', 'BY', 'scheffe', 'dunnettx', 'mvt', 'none'];
// Declared only as a string, though nothing but the words is taken; for some the documented default, which the definition does
// not give. tests/declared-words.test.js gives each word to the function.
export const DECLARED_WORDS = {
  'dist.options.method': 'euclidean', 'hclust.options.method': 'complete', 'glmNb.options.link': 'log', 'geeglm.options.family': 'gaussian',
  'geeglm.options.link': undefined, 'emmTest.options.crossAdjust': 'none', 'emmSummary.options.crossAdjust': 'none',
  'density.options.kernel': undefined, 'smoothRoc.options.kernel': undefined, 'kmeans.options.algorithm': 'Hartigan-Wong',
};

/**
 * The control as it is shown: `select` with `choices`, `number-input`, or `number-input` with `words` (a number, or one of a
 * few words). `usual` is the documented default of a setting that is passed only when it is changed; with `free`, something
 * of the user's own can be written instead of a choice (coefficients, weights, one word for each variable).
 */
export function shownControl(control, fn) {
  if (!['union-input', 'text-input'].includes(control.widget)) return control;
  const key = `${fn}.${control.path}`;
  const adjust = !control.choices && control.path === 'options.adjust' && /^emm|^contrast$|^pairs$|^emtrends$|^lsmeans$/.test(fn);
  const choices = adjust ? EMM_ADJUST.map((value) => ({ value })) : control.choices ?? [];
  if (!choices.length) return TYPED_NUMBERS.has(key) ? { ...control, widget: 'number-input' } : control;
  const word = control.defaultValue !== undefined ? undefined : DECLARED_WORDS[key] ?? control.defaultExpression;
  const usual = choices.some(({ value }) => value === word) ? { usual: word } : {};
  if (TYPED_WORDS_OR_NUMBER.has(key)) return { ...control, ...usual, widget: 'number-input', words: choices };
  return { ...control, ...usual, widget: 'select', choices, ...(adjust || TYPED_WORDS.has(key) || key in DECLARED_WORDS ? {} : { free: true }) };
}
