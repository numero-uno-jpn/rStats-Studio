// What the propensity score analysis (analyses/propensity) and the balance chart (charts/types/balance.js) share: which
// columns are amounts, which rows can be used, and the names of the terms that rStats.js makes of the covariates.
import { columnNames, present } from '../charts/chart-names.js';

/** A column of numbers that is not a category. */
export const isAmount = ({ type, role }) => ['number', 'integer'].includes(type) && !['nominal', 'ordinal'].includes(role);

/** The places of the rows with a value in the treatment and in every covariate. */
export function usablePlaces(rows, treatment, covariates) {
  return [...rows.keys()].filter((at) => present(rows[at][treatment.name])
    && covariates.every((variable) => present(rows[at][variable.name]) && (!isAmount(variable) || Number.isFinite(Number(rows[at][variable.name])))));
}

/** The covariates by short names (c0, c1, …): those of the columns could look like a column with its category. */
export const shortColumns = (rows, covariates) => Object.fromEntries(covariates.map((variable, i) => [`c${i}`,
  rows.map((row) => (isAmount(variable) ? Number(row[variable.name]) : String(row[variable.name])))]));

/** A term of the balance table (c0, or c1_male): { at: which covariate, level, name }; null for the propensity score itself. */
export function termsOf(covariates) {
  const labels = columnNames(covariates);
  return (key) => {
    const [, at, level] = /^c(\d+)(?:_([\s\S]*))?$/.exec(key) ?? [];
    if (at === undefined) return null;
    return { at: Number(at), level: level ?? null, name: level === undefined ? labels[at] : `${labels[at]}: ${level}` };
  };
}

/** The terms that can be added to the model: squares of amounts, then products of two covariates. Pairs of column IDs. */
export const possibleTerms = (covariates) => [
  ...covariates.filter(isAmount).map(({ id }) => [id, id]),
  ...covariates.flatMap(({ id }, i) => covariates.slice(i + 1).map((other) => [id, other.id])),
];
export const sameTerm = ([a, b], [c, d]) => (a === c && b === d) || (a === d && b === c);

/**
 * Columns for the added terms, beside those of shortColumns: [{ key, values, name, category }]. A category has one column of
 * 0 and 1 for each value after the first; which one is left out changes no weight, as the covariates are in the model too.
 * @param {(variable: object, cells: string[]) => string[]} levelsOf the values of a category in their order
 */
export function addedColumns(chosen, covariates, columns, levelsOf) {
  const names = columnNames(covariates);
  const partsOf = (at) => {
    const cells = columns[`c${at}`];
    if (isAmount(covariates[at])) return [{ values: cells, name: names[at], category: false }];
    return levelsOf(covariates[at], cells).slice(1).map((level) => ({ values: cells.map((cell) => Number(cell === String(level))), name: `${names[at]}: ${level}`, category: true }));
  };
  const place = (id) => covariates.findIndex((variable) => variable.id === id);
  return possibleTerms(covariates).filter((term) => chosen.some((other) => sameTerm(term, other))).flatMap(([a, b]) => (a === b
    ? partsOf(place(a)).map(({ values, name }) => ({ values: values.map((value) => value * value), name: `${name}²`, category: false }))
    : partsOf(place(a)).flatMap((one) => partsOf(place(b)).map((other) => ({
      values: one.values.map((value, i) => value * other.values[i]), name: `${one.name} × ${other.name}`, category: one.category && other.category,
    }))))).filter(({ values }) => new Set(values).size > 1).map((column, i) => ({ key: `t${i}`, ...column }));
}

/** Whether a propensity score says for certain which group someone is in: there is nobody to compare with. */
export const isCertain = (score) => !(score > 1e-9 && score < 1 - 1e-9);
