// rstats-ui 0.3.0 describes a setting that takes a few words, or a number or nothing, as text to type. What it takes is read
// from the type definitions of rStats.js (typed-choices.js), so that it can be chosen, or typed as a number.
import { TYPED_CHOICES, TYPED_NUMBERS } from './typed-choices.js';

const EMM_ADJUST = ['tukey', 'sidak', 'bonferroni', 'holm', 'hochberg', 'hommel', 'BH', 'BY', 'scheffe', 'dunnettx', 'mvt', 'none'];
const KERNELS = ['gaussian', 'epanechnikov', 'rectangular', 'triangular', 'biweight', 'cosine', 'optcosine'];
// Declared only as a string, so that no type says what they take. tests/declared-words.test.js gives each word to the function.
// `usual`: the documented default. `free`: something of the user's own can be written instead (coefficients, weights).
export const DECLARED_WORDS = {
  'dist.options.method': { words: ['euclidean', 'maximum', 'manhattan', 'canberra', 'binary', 'minkowski'], usual: 'euclidean' },
  'hclust.options.method': { words: ['ward.D2', 'ward.D', 'single', 'complete', 'average', 'mcquitty', 'median', 'centroid'], usual: 'complete' },
  'density.options.kernel': { words: KERNELS },
  'smoothRoc.options.kernel': { words: KERNELS },
  'glmNb.options.link': { words: ['log', 'sqrt', 'identity'], usual: 'log' },
  'geeglm.options.family': { words: ['gaussian', 'binomial', 'poisson', 'Gamma', 'inverse.gaussian', 'quasibinomial', 'quasipoisson'], usual: 'gaussian' },
  'geeglm.options.link': { words: ['identity', 'log', 'logit', 'probit', 'cloglog', 'cauchit', 'inverse', 'sqrt'] },
  'contrast.method': { words: ['eff', 'pairwise', 'revpairwise', 'trt.vs.ctrl', 'trt.vs.ctrlk', 'consec', 'poly', 'mean_chg', 'del.eff', 'identity'], free: true },
  'emmTest.options.crossAdjust': { words: ['none', 'sidak', 'bonferroni', 'holm', 'hochberg', 'hommel', 'BH', 'BY'], usual: 'none' },
  'emmConfint.options.crossAdjust': { words: ['none', 'sidak', 'bonferroni'], usual: 'none' },
  'emmSummary.options.crossAdjust': { words: ['none', 'sidak', 'bonferroni', 'holm', 'hochberg', 'hommel', 'BH', 'BY'], usual: 'none' },
  ...Object.fromEntries(['emmeans', 'emtrends'].map((fn) => [`${fn}.options.weights`, { words: ['equal', 'proportional', 'outer', 'cells', 'flat'], usual: 'equal', free: true }])),
};

/**
 * The control as it is shown: `select` with `choices`, `number-input`, or `number-input` with `words` (a number, or one of a
 * few words). `usual` is the documented default of a setting that is passed only when it is changed.
 */
export function shownControl(control, fn) {
  if (!['union-input', 'text-input'].includes(control.widget)) return control;
  const key = `${fn}.${control.path}`;
  const known = TYPED_CHOICES[key] ?? DECLARED_WORDS[key] ?? (/^emm|^contrast$|^pairs$|^emtrends$|^lsmeans$/.test(fn) && control.path === 'options.adjust' ? { words: EMM_ADJUST } : null);
  if (!known) return TYPED_NUMBERS.has(key) ? { ...control, widget: 'number-input' } : control;
  const word = control.defaultValue !== undefined ? undefined : known.usual ?? control.defaultExpression;
  const usual = known.words.includes(word) ? { usual: word } : {};
  const choices = known.words.map((value) => ({ value }));
  return known.number ? { ...control, ...usual, widget: 'number-input', words: choices } : { ...control, ...usual, widget: 'select', choices, ...(known.free ? { free: true } : {}) };
}
