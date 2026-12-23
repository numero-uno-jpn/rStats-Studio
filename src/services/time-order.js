// The rows of a series in the order of its time (or order) column, for every analysis over time.
import { AnalysisInputError, fillMessage, inputErrorCopy } from '../analyses/require-variables.js';

const blank = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));

/**
 * [{ row, index, order }]: `index` is the place among the rows used. Without an order column, the rows as they are.
 * A row without its place in time stops the analysis: put at the end it would pass for the newest one, and left out it
 * would close a gap in time. Only a row that is empty in all columns (the end of a pasted table) says nothing and is skipped.
 * `required`: which rows need their place (those the analysis uses).
 */
export function orderedByTime(dataset, orderVariable, { locale, required = () => true } = {}) {
  const items = dataset.rows.map((row, index) => ({ row, index, order: orderVariable ? row[orderVariable.name] : null }));
  if (!orderVariable) return items;
  const placed = items.filter((item) => !blank(item.order));
  const unplaced = items.filter((item) => blank(item.order) && dataset.variables.some((variable) => !blank(item.row[variable.name])) && required(item.row));
  if (unplaced.length) {
    throw new AnalysisInputError(fillMessage(inputErrorCopy(locale).orderMissing, { column: orderVariable.label || orderVariable.name, count: unplaced.length }));
  }
  return placed.sort((a, b) => (typeof a.order === 'number' && typeof b.order === 'number'
    ? a.order - b.order
    : String(a.order).localeCompare(String(b.order), locale, { numeric: true })) || a.index - b.index);
}
