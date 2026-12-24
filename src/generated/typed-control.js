// rstats-ui 0.3.0 describes a setting that takes a few words, or a number or nothing, as text to type. What it takes is read
// from the type definitions of rStats.js (typed-choices.js), so that it can be chosen, or typed as a number.
import { TYPED_CHOICES, TYPED_NUMBERS } from './typed-choices.js';

// Declared only as a string: the methods the estimated marginal means know, as in the dedicated screen.
const EMM_ADJUST = ['tukey', 'sidak', 'bonferroni', 'holm', 'hochberg', 'hommel', 'BH', 'BY', 'scheffe', 'dunnettx', 'mvt', 'none'];

/**
 * The control as it is shown: `select` with `choices`, `number-input`, or `number-input` with `words` (a number, or one of a
 * few words). `usual` is the documented default of a setting that is passed only when it is changed.
 */
export function shownControl(control, fn) {
  if (!['union-input', 'text-input'].includes(control.widget)) return control;
  const key = `${fn}.${control.path}`;
  const known = TYPED_CHOICES[key] ?? (/^emm|^contrast$|^pairs$|^emtrends$|^lsmeans$/.test(fn) && control.path === 'options.adjust' ? { words: EMM_ADJUST } : null);
  if (!known) return TYPED_NUMBERS.has(key) ? { ...control, widget: 'number-input' } : control;
  const usual = known.words.includes(control.defaultExpression) ? { usual: control.defaultExpression } : {};
  const choices = known.words.map((value) => ({ value }));
  return known.number ? { ...control, ...usual, widget: 'number-input', words: choices } : { ...control, ...usual, widget: 'select', choices };
}
