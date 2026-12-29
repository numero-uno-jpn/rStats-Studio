// Subgroup analysis of a regression model: the ratio of one predictor (hazard ratio, odds ratio, …) in each category of other
// columns, and the test of its interaction with them. Every model is fitted by rStats.js: the formula of the analysis without the subgroup's own column,
// on the rows of the category; the test compares the models with and without the interaction, on all rows.
import { formulaLevels, orderedLevels } from '../services/data-definitions.js';
import { mentions, NAME } from '../services/formula-words.js';
import { AnalysisInputError, fillMessage } from './require-variables.js';

const isBlank = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
const nameOf = (variable) => variable.label || variable.name;
const isNumeric = (variable) => ['number', 'integer'].includes(variable.type);

/** The terms of a right-hand side, split at the + signs outside brackets. */
function termsOf(text) {
  const terms = [''];
  let depth = 0;
  for (const letter of text) {
    if (letter === '(') depth += 1;
    if (letter === ')') depth -= 1;
    if (letter === '+' && depth === 0) terms.push('');
    else terms[terms.length - 1] += letter;
  }
  return terms.map((term) => term.trim()).filter(Boolean);
}
/** The column of a term that is only that column: age or factor(age). */
const within = (call) => {
  const pattern = new RegExp(call ? `^${call}\\s*\\(\\s*(${NAME})\\s*\\)$` : `^(${NAME})$`, 'u');
  return (term) => pattern.exec(term)?.[1] ?? null;
};
const [plainTerm, factorTerm, strataOfTerm] = ['', 'factor', 'strata'].map(within);
const columnOfTerm = (term) => plainTerm(term) ?? factorTerm(term);

/**
 * input: { formula, data (by formula name), levels (orders by formula name), exposure and columns ({ variable, alias }), words
 *   (messages: exposure, complex, categories), beside (names of columns the model needs outside its formula), model }.
 * model: { fit(formula, data, levels, places) , first (where the coefficient of the first term stands), namesOf(fit),
 *   lineOf(fit, column of the compared one in the rows used) → { n, events?, ratio?, lower?, upper?, stdError? }, compare(small,
 *   large) → { statistic, df, p } or null, robust(fit) }.
 * Returns { exposureId, contrast ({ level, reference }, or null for a numeric column), rows, tests }.
 */
export function modelSubgroups({ formula, data, levels, exposure, columns, words, beside = [], model }) {
  const fail = (message, variable) => { throw new AnalysisInputError(fillMessage(message, { column: nameOf(variable) })); };
  const [response, right] = formula.split('~').map((part) => part.trim());
  const terms = termsOf(right);
  const exposureTerm = terms.find((term) => columnOfTerm(term) === exposure.alias);
  if (!exposureTerm || terms.some((term) => term !== exposureTerm && mentions(term, exposure.alias))) fail(words.exposure, exposure.variable);
  const orders = { ...levels };

  // The compared column is the first term, so its coefficient is the first one after an intercept: names can be alike ("dose" with the category 1, "dose1").
  function fit(others, places = null) {
    const rightSide = [exposureTerm, ...others].join(' + ');
    const names = Object.keys(data).filter((name) => beside.includes(name) || mentions(`${response} ${rightSide}`, name));
    const part = Object.fromEntries(names.map((name) => [name, places ? places.map((at) => data[name][at]) : data[name]]));
    // A category that no row of the subgroup has would be a column of zeros. The status keeps both of its values.
    const found = (name, list) => list.filter((level) => part[name].some((value) => !isBlank(value) && String(value) === String(level)));
    const used = Object.fromEntries(names.filter((name) => orders[name]).map((name) => [name, mentions(response, name) ? orders[name] : found(name, orders[name])]));
    return model.fit(`${response} ~ ${rightSide}`, part, formulaLevels(rightSide, used), places);
  }
  const without = (term) => terms.filter((item) => item !== exposureTerm && !term.includes(item));

  const nameIn = (fitted) => model.namesOf(fitted)[model.first];
  const overall = fit(without([]));
  // Without an intercept every category has a coefficient, and none of them compares two.
  if (model.first && model.namesOf(overall)[0] !== '(Intercept)') fail(words.exposure, exposure.variable);
  const observed = orderedLevels(exposure.variable, data[exposure.alias]).map(String);
  let contrast = null;
  if (nameIn(overall) !== exposureTerm) {
    if (observed.length !== 2) fail(words.categories, exposure.variable);
    const level = nameIn(overall).slice(exposureTerm.length);
    contrast = { level, reference: observed.find((item) => item !== level) };
    // The same category is the reference in every subgroup.
    orders[exposure.alias] = [contrast.reference, contrast.level];
  } else if (exposure.variable.role !== 'continuous' && observed.length === 2 && Math.abs(observed[0] - observed[1]) === 1) {
    const [reference, level] = [...observed].sort((a, b) => a - b);
    contrast = { level, reference };
  }
  const coefficient = contrast && orders[exposure.alias] ? exposureTerm + contrast.level : exposureTerm;

  const line = (fitted) => model.lineOf(fitted, nameIn(fitted) === coefficient);

  const rows = [{ columnId: null, level: null, ...line(overall) }];
  const tests = [];
  const robust = Boolean(model.robust?.(overall));
  for (const { variable, alias } of columns) {
    const own = terms.filter((term) => columnOfTerm(term) === alias || strataOfTerm(term) === alias);
    const others = without(own);
    if (alias === exposure.alias || mentions(response, alias) || others.some((term) => mentions(term, alias))) fail(words.complex, variable);
    const cells = data[alias];
    for (const level of orderedLevels(variable, cells).map(String)) {
      const places = cells.flatMap((value, at) => (!isBlank(value) && String(value) === level ? [at] : []));
      let made;
      // With only one category of the compared column, say, there is no model; the other subgroups are still shown.
      try { made = line(fit(others, places)); } catch { made = { n: places.length }; }
      rows.push({ columnId: variable.id, level, ...made });
    }
    // Its main effect is in both models; as a stratum it has its own baseline hazards in both.
    const name = isNumeric(variable) ? `factor(${alias})` : alias;
    const base = [...others, own.some(strataOfTerm) ? `strata(${alias})` : name];
    const test = { columnId: variable.id };
    // The likelihood ratio takes the rows as independent, which robust errors are chosen not to.
    if (!robust) {
      try {
        const [small, large] = [base, [...base, `${exposureTerm}:${name}`]].map((list) => fit(list));
        Object.assign(test, model.compare(small, large));
      } catch { /* no test */ }
    }
    tests.push(test);
  }
  return { exposureId: exposure.variable.id, contrast, robust, rows, tests };
}
