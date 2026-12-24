// Subgroup analysis of a Cox regression: the hazard ratio of one predictor in each category of other columns, and the test of
// its interaction with them. Every model is fitted by rStats.js: the formula of the analysis without the subgroup's own column,
// on the rows of the category; the test compares the models with and without the interaction, on all rows.
import { formulaLevels, orderedLevels } from '../../services/data-definitions.js';
import { AnalysisInputError, fillMessage } from '../require-variables.js';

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
/** The column of a term that is only that column: v3 or factor(v3). */
const columnOfTerm = (term) => (/^(\w+)$/.exec(term) ?? /^factor\s*\(\s*(\w+)\s*\)$/.exec(term))?.[1] ?? null;
const strataOfTerm = (term) => /^strata\s*\(\s*(\w+)\s*\)$/.exec(term)?.[1] ?? null;
const mentions = (text, alias) => new RegExp(String.raw`\b${alias}\b`).test(text);

/**
 * input: { api, formula, data (by formula name), levels (orders by formula name), options (of the model), exposure and
 * columns ({ variable, alias }), words (messages: exposure, complex, categories) }.
 * Returns { exposureId, contrast ({ level, reference }, or null for a numeric column), rows, tests }.
 */
export function coxSubgroups({ api, formula, data, levels, options, exposure, columns, words }) {
  const fail = (message, variable) => { throw new AnalysisInputError(fillMessage(message, { column: nameOf(variable) })); };
  const [response, right] = formula.split('~').map((part) => part.trim());
  const terms = termsOf(right);
  const exposureTerm = terms.find((term) => columnOfTerm(term) === exposure.alias);
  if (!exposureTerm || terms.some((term) => term !== exposureTerm && mentions(term, exposure.alias))) fail(words.exposure, exposure.variable);
  const orders = { ...levels };

  // The compared column is the first term, so its coefficient is the first one: names can be alike ("v1" with the category 1, "v11").
  function fit(others, places = null) {
    const rightSide = [exposureTerm, ...others].join(' + ');
    const names = Object.keys(data).filter((name) => mentions(`${response} ${rightSide}`, name));
    const part = Object.fromEntries(names.map((name) => [name, places ? places.map((at) => data[name][at]) : data[name]]));
    // A category that no row of the subgroup has would be a column of zeros. The status keeps both of its values.
    const found = (name, list) => list.filter((level) => part[name].some((value) => !isBlank(value) && String(value) === String(level)));
    const used = Object.fromEntries(names.filter((name) => orders[name]).map((name) => [name, mentions(response, name) ? orders[name] : found(name, orders[name])]));
    return api.tests.coxph(`${response} ~ ${rightSide}`, part, { ...options, ...(options.weights && places ? { weights: places.map((at) => options.weights[at]) } : {}), levels: formulaLevels(rightSide, used) });
  }
  const without = (term) => terms.filter((item) => item !== exposureTerm && !term.includes(item));

  const overall = fit(without([]));
  const observed = orderedLevels(exposure.variable, data[exposure.alias]).map(String);
  let contrast = null;
  if (overall.coefNames[0] !== exposureTerm) {
    if (observed.length !== 2) fail(words.categories, exposure.variable);
    const level = overall.coefNames[0].slice(exposureTerm.length);
    contrast = { level, reference: observed.find((item) => item !== level) };
    // The same category is the reference in every subgroup.
    orders[exposure.alias] = [contrast.reference, contrast.level];
  } else if (exposure.variable.role !== 'continuous' && observed.length === 2 && Math.abs(observed[0] - observed[1]) === 1) {
    const [reference, level] = observed.toSorted((a, b) => a - b);
    contrast = { level, reference };
  }
  const coefficient = contrast && orders[exposure.alias] ? exposureTerm + contrast.level : exposureTerm;

  function line(model) {
    // Without an event in one of the compared categories the estimate runs away to 0 or infinity.
    const known = model.coefNames[0] === coefficient && model.nevent > 0 && Number.isFinite(model.coefficients[0]) && Number.isFinite(model.upper[0]) && model.lower[0] > 0;
    return { n: model.n, events: model.nevent, ...(known ? { ratio: Math.exp(model.coefficients[0]), lower: model.lower[0], upper: model.upper[0], stdError: Math.log(model.upper[0] / model.lower[0]) / (2 * api.core.qnorm((1 + options.confLevel) / 2)) } : {}) };
  }

  const rows = [{ columnId: null, level: null, ...line(overall) }];
  const tests = [];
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
    if (!overall.usedRobust) {
      try {
        const [small, large] = [base, [...base, `${exposureTerm}:${name}`]].map((list) => fit(list));
        const statistic = Math.max(0, 2 * (large.loglik.at(-1) - small.loglik.at(-1)));
        const df = large.logtest.df - small.logtest.df;
        if (df > 0 && large.n === small.n) Object.assign(test, { statistic, df, p: api.core.pchisq(statistic, df, { lowerTail: false }) });
      } catch { /* no test */ }
    }
    tests.push(test);
  }
  return { exposureId: exposure.variable.id, contrast, robust: Boolean(overall.usedRobust), rows, tests };
}
