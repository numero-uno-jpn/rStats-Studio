// "Rows used in this analysis" (docs/UI_SPECIFICATION.ja.md §54): a condition of one analysis, beside the row filter of the
// data. The option `analysisRowFilters` holds them as { section: expression }; a card keeps the one it was calculated with
// as `dependencies.rowCondition`, and the data kept with it have both conditions as their row filter.
import { bindingFor } from '../generated/catalog.js';
import { overloadBinding, readsNoData } from '../generated/form-state.js';
import { readsTypedTable } from './count-table.js';
import { buildAnalysisDataset } from './data-definitions.js';
import { followNames, parseRowFilter } from './row-filter.js';

/** Whether the analysis reads rows of the data: not typed values or a typed table, nor only the model of another card. */
export function readsRows(section, options) {
  if (readsTypedTable(section, options)) return false;
  const binding = bindingFor(section);
  if (!binding) return true;
  const state = options?.generatedForms?.[section];
  return !readsNoData({ ...overloadBinding(binding, state?.overloadId), models: undefined }, state);
}

/** Whether the analysis takes typed values only (a sample size, a distribution): the data on the left have no part in it. */
export function usesNoData(section, options) {
  const binding = bindingFor(section);
  const state = options?.generatedForms?.[section];
  return Boolean(binding) && readsNoData(overloadBinding(binding, state?.overloadId), state);
}

/** Whether the analysis can do nothing without data: no way of filling its form takes typed values only. */
export function needsData(section, options) {
  if (!readsRows(section, options)) return false;
  return !bindingFor(section)?.overloads.some((overload) => readsNoData({ ...overload, models: undefined }, undefined));
}

/** The condition of the analysis, '' without one. */
export function ownRowFilter(section, options) {
  const expression = options?.analysisRowFilters?.[section]?.trim() || '';
  return expression && readsRows(section, options) ? expression : '';
}

/** The data with the condition of an analysis beside their row filter. Throws RowFilterError when it cannot be read. */
export function withOwnRows(dataset, expression) {
  if (!expression) return dataset;
  // By itself first: put in brackets, "a) | (b" could be read.
  parseRowFilter(expression, { variables: dataset.allVariables ?? dataset.variables });
  const shared = dataset.rowFilter?.expression?.trim();
  return { ...dataset, rowFilter: { expression: shared ? `(${shared}) & (${expression})` : expression } };
}

/** What is wrong with the condition by itself (a RowFilterError, its position counted in it), or null. */
export function rowFilterProblem(dataset, expression) {
  try { buildAnalysisDataset({ ...dataset, rowFilter: { expression } }); return null; } catch (error) {
    if (!error.code) throw error;
    return error;
  }
}

/** The conditions written for the columns as they are named now (`before`, `after`: all variables, matched by id). */
export function followedRowFilters(filters, before, after) {
  return Object.fromEntries(Object.entries(filters ?? {}).map(([section, expression]) => [section, expression ? followNames(expression, before, after) : expression]));
}
