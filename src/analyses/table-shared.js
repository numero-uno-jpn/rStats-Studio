// What the result tables of the analyses (<id>/table.js) share.
import { limitsOf } from '../services/limits.js';

/** The columns of the data the result was made from: not of the present data, which may have changed since. */
export const columnsOf = (record) => record.inputSnapshot?.dataset?.variables ?? record.tableVariables ?? [];

/** A confidence level as it stands before the %: 0.95 → 95. */
export const percent = (level, locale) => Number((100 * level).toFixed(4)).toLocaleString(locale);

export function nameOfColumn(record, id) {
  const variable = columnsOf(record).find((item) => item.id === id);
  return variable ? variable.label || variable.name : '';
}

/**
 * The unit of a ratio (services/result-table.js): two decimals from 1 upwards, more for a small ratio or a precise one.
 * `stdError`: that of its logarithm.
 */
export function ratioUnit(ratio, stdError) {
  const sizes = [1, ratio, 10 * ratio * stdError].filter((size) => Number.isFinite(size) && size > 0);
  return Math.min(...sizes);
}

/** The unit whose decimals suit all of these values (services/result-table.js): the smallest that is not zero. */
export function smallestUnit(values) {
  const sizes = values.map(Math.abs).filter((size) => Number.isFinite(size) && size > 0);
  return sizes.length ? limitsOf(sizes)[0] : undefined;
}

/** With fewer clusters than about this, robust standard errors tend to be too small (Angrist & Pischke 2009; Cameron & Miller 2015). */
export const FEW_CLUSTERS = 40;
