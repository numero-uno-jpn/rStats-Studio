// Data definitions: the source data stay as imported and edited; analyses see them through
// these definitions (like SPSS variable view / R haven). Nothing here rewrites the source rows.
//
//   variable.missingCodes  ['-99', '不明']   values treated as missing (compared as text)
//   variable.missingRange  { low, high }      numeric range treated as missing (numeric variables)
//   variable.levels        ['Low', 'Medium', 'High']  category order (first = reference)
//   dataset.rowFilter      { expression }     rows used by every analysis (services/row-filter.js)
import { toRaw } from 'vue';
import { factorOf, isFactor, mentions } from './formula-words.js';
import { compileRowFilter } from './row-filter.js';

const isBlank = (value) => value === null || value === undefined || value === ''
  || (typeof value === 'number' && Number.isNaN(value));

const isEmptyText = (value) => typeof value === 'string' && value.trim() === '';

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

/** The values of a column with its user-defined missing values taken as missing (for summaries of a whole column). */
export function valuesInUse(variable, rows) {
  const coded = variable.missingCodes?.length || variable.missingRange;
  // A text of spaces only is empty, as in the analyses (buildAnalysisDataset).
  const missing = (value) => isEmptyText(value) || (coded && isUserMissing(variable, value));
  return rows.map((row) => (missing(row[variable.name]) ? null : row[variable.name]));
}

/**
 * The level lists of a formula, or its contrasts (anything given by column): `factor(age)` takes them under the term as it is
 * printed, a bare `age` under the name.
 */
export function formulaLevels(formula, levels) {
  const terms = Object.entries(levels).filter(([name]) => isFactor(formula, name)).map(([name, values]) => [`factor(${name})`, values]);
  return { ...levels, ...Object.fromEntries(terms) };
}

/** The contrasts of the factors in a formula, each under the name it has there only: any other name is reported as absent. */
export function formulaContrasts(formula, contrasts) {
  return Object.fromEntries(Object.entries(contrasts).flatMap(([name, value]) => {
    const bare = mentions(formula.split('~').slice(1).join('~').replace(factorOf(name), ''), name);
    return [...(isFactor(formula, name) ? [[`factor(${name})`, value]] : []), ...(bare ? [[name, value]] : [])];
  }));
}

/**
 * Category order: the variable's levels first (in their order), then values that occur but are not listed: numbers by their
 * size, words by their characters (as rStats.js sorts them), so that sorting the rows changes no result. Levels that do not
 * occur are kept only with includeUnobserved (e.g. to show zero counts in a frequency table).
 */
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
  else observed.sort();
  return [
    ...defined.filter((level) => includeUnobserved || seen.has(level)),
    ...observed.filter((level) => !definedSet.has(level)),
  ];
}

/** Whether the settings of a column have an order of categories (shown and changed in VariableDefinitionsEditor.vue). */
export const hasCategoryOrder = ({ role, type }) => role !== 'id' && (['nominal', 'ordinal'].includes(role) || ['factor', 'text'].includes(type));

/** `full` with the categories of `order` in that order; the others (e.g. only in rows left out) keep their places. */
export function mergedOrder(full, order) {
  const next = order.map(String);
  const moved = new Set(next);
  return [...full.map((level) => (moved.has(level) ? next.shift() : level)), ...next];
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

/**
 * The definitions of a column whose values are written as another type (`convert`: a value → the new one, or null): "09" as
 * a missing code or a category is 9 among numbers, and the values in the range of missing numbers are codes among words.
 */
export function convertedDefinitions(variable, values, convert, toNumbers) {
  const { missingCodes, missingRange, levels, ...rest } = variable;
  const text = (value) => { const converted = convert(value); return converted === null || converted === undefined || Number.isNaN(converted) ? String(value) : String(converted); };
  const inRange = !toNumbers && missingRange ? values.filter((value) => isUserMissing({ type: 'number', missingRange }, value)) : [];
  const codes = [...new Set([...(missingCodes ?? []), ...inRange].map(text))];
  const order = [...new Set((levels ?? []).map(text))];
  return { ...rest, ...(codes.length ? { missingCodes: codes } : {}), ...(missingRange && toNumbers ? { missingRange } : {}), ...(order.length ? { levels: order } : {}) };
}

const cache = new WeakMap();

/**
 * The dataset as analyses see it: user-missing values become null, then the row filter keeps
 * the rows whose condition is TRUE. Returns { dataset, info }. Throws RowFilterError when the
 * filter is invalid. Results are cached per dataset object (datasets are replaced on change).
 */
export function buildAnalysisDataset(dataset) {
  if (cache.has(dataset)) return cache.get(dataset);
  // Also the columns hidden from the lists, which the filter may use (allVariables: see App.vue analysisChoiceDataset).
  const all = dataset.allVariables ?? dataset.variables;
  const coded = all.filter((variable) => variable.missingCodes?.length || variable.missingRange);
  const userMissingCounts = Object.fromEntries(coded.map((variable) => [variable.id, 0]));
  // Without Vue's proxies: every cell is read, which takes many times as long through them.
  const source = toRaw(dataset.rows);
  let rows = source;
  // An empty cell is missing also in a column of text ("" there is no category of its own).
  const names = all.map(({ name }) => name);
  if (names.some((name) => rows.some((row) => isEmptyText(row[name])))) {
    rows = rows.map((row) => {
      const empty = all.filter(({ name }) => isEmptyText(row[name]));
      return empty.length ? { ...row, ...Object.fromEntries(empty.map(({ name }) => [name, null])) } : row;
    });
  }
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
  const expression = dataset.rowFilter?.expression?.trim() || '';
  let filterColumns = [];
  if (expression) {
    const compiled = compileRowFilter(expression, all);
    filterColumns = compiled.columns;
    rows = rows.filter((row) => compiled.test(row) === true);
  }
  const result = {
    dataset: rows === source ? dataset : { ...dataset, rows },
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
