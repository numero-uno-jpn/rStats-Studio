import { isFactor, mentions } from '../../services/formula-words.js';

/**
 * The columns that are categories in a Cox model, for the run and the form: words, factor(x), and codes with an order of
 * their own. The status is no covariate, and strata have no reference.
 */
export function coxCategories(variables, formula, keyFor) {
  const covariates = String(formula ?? '').replace(/\bSurv\s*\([^)]*\)|\bstrata\s*\([^)]*\)/gi, '');
  return variables.filter((variable) => {
    const alias = keyFor(variable.id);
    if (!mentions(covariates, alias)) return false;
    return ['factor', 'text'].includes(variable.type) || isFactor(covariates, alias) || Boolean(variable.levels?.length && variable.role !== 'continuous');
  });
}
