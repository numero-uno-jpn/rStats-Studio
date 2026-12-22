// The predictors of the linear model as chosen columns. A single number is kept as `predictorVariable` alone, anything else
// as the formula, so that saved work keeps its settings: a formula made of columns only is read back into the choice.
const compact = (text) => String(text ?? '').replace(/\s+/g, '');

/** The aliases in `v4 ~ v3 + factor(v2)` (also with `- 1`), or null for a formula with anything else in it. */
export function plainTerms(formula) {
  const [, right] = compact(formula).match(/^v\d+~(.+?)(?:-1|\+0)?$/) ?? [];
  if (!right) return null;
  const terms = right.split('+').map((term) => {
    const [, factor, plain] = term.match(/^(?:factor\((v\d+)\)|(v\d+))$/) ?? [];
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
