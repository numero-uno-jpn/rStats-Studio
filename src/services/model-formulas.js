// The formulas that the forms of the regressions build from the chosen columns. A category enters as factor(group), a
// measurement as age: when the scale or the type of a column changes, the formula has to be built again, in the form and in the settings of
// a card alike. One changed by hand is left as it is.
import { toAnalysisData } from './analysisData.js';
import { buildLinearFormula, plainTerms, sameFormula } from './linear-formula.js';

const isNumber = (variable) => ['number', 'integer'].includes(variable.type);
const isCategory = (variable) => !isNumber(variable) || ['nominal', 'ordinal'].includes(variable.role);
const aliasesOf = (data) => toAnalysisData({ ...data, rows: [] }).keyFor;
const columnOf = (data, id) => data.variables.find((variable) => variable.id === id);

/** '' while a column that is needed is missing. */
export function glmFormulaOf(options, data) {
  const response = columnOf(data, options.glmResponseVariable);
  if (!response) return '';
  const keyFor = aliasesOf(data);
  const terms = (options.glmPredictorVariables ?? []).filter((id) => id !== response.id).map((id) => columnOf(data, id)).filter(Boolean)
    .map((variable) => (isCategory(variable) ? `factor(${keyFor(variable.id)})` : keyFor(variable.id)));
  return `${keyFor(response.id)} ~ ${terms.length ? terms.join(' + ') : '1'}`;
}

/** Coded numbers are categories, not one slope, also when there are two of them: codes 1 and 3 would give the ratio for 1 unit. */
export function coxFormulaOf(options, data) {
  const [time, status] = [columnOf(data, options.coxTimeVariable), columnOf(data, options.coxStatusVariable)];
  if (!time || !status) return '';
  const keyFor = aliasesOf(data);
  const terms = (options.coxPredictorVariables ?? []).map((id) => columnOf(data, id)).filter((variable) => variable && ![options.coxTimeVariable, options.coxStatusVariable, options.coxStrataVariable].includes(variable.id))
    .map((variable) => (isNumber(variable) && isCategory(variable) ? `factor(${keyFor(variable.id)})` : keyFor(variable.id)));
  const strata = columnOf(data, options.coxStrataVariable);
  if (strata) terms.push(`strata(${keyFor(strata.id)})`);
  return `Surv(${keyFor(time.id)}, ${keyFor(status.id)}) ~ ${terms.length ? terms.join(' + ') : '1'}`;
}

/** The linear model keeps its predictors in the formula itself: they are read back from `options` as they were in `before`. */
function linearFormulaOf(options, data, before) {
  const outcome = columnOf(data, options.outcomeVariable);
  const terms = plainTerms(options.regressionFormula);
  if (!outcome || !terms) return '';
  const wasAt = aliasesOf(before);
  const all = before.allVariables ?? before.variables;
  const columns = terms.map((alias) => all.find(({ id }) => wasAt(id) === alias)).map((variable) => variable && columnOf(data, variable.id));
  if (!columns.every(Boolean)) return '';
  const keyFor = aliasesOf(data);
  return buildLinearFormula(keyFor(outcome.id), columns.map((variable) => ({ alias: keyFor(variable.id), category: isCategory(variable) })), options.regressionIntercept);
}

const BUILDERS = { glmFormula: glmFormulaOf, coxFormula: coxFormulaOf, regressionFormula: linearFormulaOf };

/** Which formulas in `options` are the ones built from the columns chosen among `data`. */
export function followedFormulas(options, data) {
  return Object.keys(BUILDERS).filter((key) => String(options[key] ?? '').trim() && sameFormula(options[key], BUILDERS[key](options, data, data)));
}

/**
 * Those formulas for the columns of `now`: { key: formula }. `written`: the settings with their formulas already written for
 * `now` (services/formula-columns.js).
 */
export function rebuiltFormulas(keys, options, written, before, now) {
  return Object.fromEntries(keys.flatMap((key) => {
    // A column that is gone is marked in it: it must not be left out without a word.
    if (String(written[key]).includes('«')) return [];
    const formula = key === 'regressionFormula' ? linearFormulaOf({ ...written, regressionFormula: options.regressionFormula }, now, before) : BUILDERS[key](written, now);
    return formula ? [[key, formula]] : [];
  }));
}
