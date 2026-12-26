// The predictors of the linear model as chosen columns. A single number is kept as `predictorVariable` alone, anything else
// as the formula, so that saved work keeps its settings: a formula made of columns only is read back into the choice.
import { NAME } from './formula-words.js';

const compact = (text) => String(text ?? '').replace(/\s+/g, '');

const RIGHT = new RegExp(`^${NAME}~(.+?)(?:-1|\\+0)?$`, 'u');
const TERM = new RegExp(`^(?:factor\\((${NAME})\\)|(${NAME}))$`, 'u');
/** The names in `score ~ age + factor(group)` (also with `- 1`), or null for a formula with anything else in it. */
export function plainTerms(formula) {
  const [, right] = compact(formula).match(RIGHT) ?? [];
  if (!right) return null;
  const terms = right.split('+').map((term) => {
    const [, factor, plain] = term.match(TERM) ?? [];
    return factor ?? plain;
  });
  return terms.every(Boolean) && new Set(terms).size === terms.length ? terms : null;
}

/** `predictors`: [{ alias, category }]. */
export function buildLinearFormula(outcome, predictors, intercept = true) {
  if (!outcome || !predictors.length) return '';
  const terms = predictors.map(({ alias, category }) => (category ? `factor(${alias})` : alias));
  return `${outcome} ~ ${terms.join(' + ')}${intercept ? '' : ' - 1'}`;
}

export const sameFormula = (a, b) => compact(a) === compact(b);
