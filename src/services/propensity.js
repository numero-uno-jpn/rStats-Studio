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

/** Whether a propensity score says for certain which group someone is in: there is nobody to compare with. */
export const isCertain = (score) => !(score > 1e-9 && score < 1 - 1e-9);
