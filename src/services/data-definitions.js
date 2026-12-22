// Data definitions: the source data stay as imported and edited; analyses see them through
// these definitions (like SPSS variable view / R haven). Nothing here rewrites the source rows.
//
//   variable.missingCodes  ['-99', '不明']   values treated as missing (compared as text)
//   variable.missingRange  { low, high }      numeric range treated as missing (numeric variables)
//   variable.levels        ['Low', 'Medium', 'High']  category order (first = reference)
//   dataset.rowFilter      { expression }     rows used by every analysis (services/row-filter.js)
import { compileRowFilter } from './row-filter.js';

const isBlank = (value) => value === null || value === undefined || value === ''
  || (typeof value === 'number' && Number.isNaN(value));

/** True when the value is one of the variable's user-defined missing codes or in its missing range. */
export function isUserMissing(variable, value) {
  if (isBlank(value)) return false;
  const text = String(value).trim();
  if (variable.missingCodes?.some((code) => String(code).trim() === text)) return true;
  const range = variable.missingRange;
  if (range && ['number', 'integer'].includes(variable.type)) {
    const number = Number(value);
    if (Number.isFinite(number) && number >= Number(range.low) && number <= Number(range.high)) return true;
  }
  return false;
}

/**
 * Category order: the variable's levels first (in their order), then values that occur but are
 * not listed: numbers by their size, words in order of first appearance. Levels that do not occur are kept only with
 * includeUnobserved (e.g. to show zero counts in a frequency table).
 */
/**
 * The level lists of a formula, or its contrasts (anything given by column): `factor(v3)` takes them under the term as it is
 * printed, a bare `v3` under the name.
 */
export function formulaLevels(formula, levels) {
  const terms = Object.entries(levels).filter(([name]) => new RegExp(`\\bfactor\\s*\\(\\s*${name}\\s*\\)`).test(formula)).map(([name, values]) => [`factor(${name})`, values]);
  return { ...levels, ...Object.fromEntries(terms) };
}

export function orderedLevels(variable, values, { includeUnobserved = false } = {}) {
  const observed = [];
  const seen = new Set();
  for (const value of values) {
    if (isBlank(value)) continue;
    const text = String(value);
    if (!seen.has(text)) { seen.add(text); observed.push(text); }
  }
  const defined = (variable?.levels || []).map(String);
  const definedSet = new Set(defined);
  if (['number', 'integer'].includes(variable?.type)) observed.sort((a, b) => Number(a) - Number(b));
  return [
    ...defined.filter((level) => includeUnobserved || seen.has(level)),
    ...observed.filter((level) => !definedSet.has(level)),
  ];
}

/**
 * Comparator for group labels: labels listed in levels come first, in that order; the rest
 * follow, sorted by fallback. Labels are matched as text (numbers and strings alike).
 */
export function levelComparator(levels, fallback) {
  const rank = new Map((levels || []).map((level, index) => [String(level), index]));
  return (a, b) => {
    const left = rank.get(String(a));
    const right = rank.get(String(b));
    if (left !== undefined && right !== undefined) return left - right;
    if (left !== undefined) return -1;
    if (right !== undefined) return 1;
    return fallback(a, b);
  };
}

const cache = new WeakMap();

/**
 * The dataset as analyses see it: user-missing values become null, then the row filter keeps
 * the rows whose condition is TRUE. Returns { dataset, info }. Throws RowFilterError when the
 * filter is invalid. Results are cached per dataset object (datasets are replaced on change).
 */
export function buildAnalysisDataset(dataset) {
  if (cache.has(dataset)) return cache.get(dataset);
  const coded = dataset.variables.filter((variable) => variable.missingCodes?.length || variable.missingRange);
  const userMissingCounts = Object.fromEntries(coded.map((variable) => [variable.id, 0]));
  let rows = dataset.rows;
  if (coded.length) {
    rows = rows.map((row) => {
      let copy = null;
      for (const variable of coded) {
        if (isUserMissing(variable, row[variable.name])) {
          copy ??= { ...row };
          copy[variable.name] = null;
          userMissingCounts[variable.id] += 1;
        }
      }
      return copy ?? row;
    });
  }
  // The filter may use columns that are hidden from the lists (allVariables: see App.vue analysisChoiceDataset).
  const expression = dataset.rowFilter?.expression?.trim() || '';
  let filterColumns = [];
  if (expression) {
    const compiled = compileRowFilter(expression, dataset.allVariables ?? dataset.variables);
    filterColumns = compiled.columns;
    rows = rows.filter((row) => compiled.test(row) === true);
  }
  const result = {
    dataset: rows === dataset.rows ? dataset : { ...dataset, rows },
    info: {
      totalRows: dataset.rows.length,
      includedRows: rows.length,
      excludedByFilter: expression ? dataset.rows.length - rows.length : 0,
      filterExpression: expression,
      filterColumns,
      userMissingCounts,
    },
  };
  cache.set(dataset, result);
  return result;
}

/** An ordinal column written in words (its order is that of its defined categories). */
export function isOrderedWords(variable) {
  return variable?.role === 'ordinal' && !['number', 'integer'].includes(variable.type);
}

/** The place of each value among the ordered categories (1, 2, …; null for a missing value), for the rank tests. */
export function orderCodes(variable, values) {
  const place = new Map(orderedLevels(variable, values).map((level, index) => [level, index + 1]));
  return values.map((value) => (isBlank(value) ? null : place.get(String(value))));
}
