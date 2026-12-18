// The values of a column worth a look in the column details (components/VariableInspectorDialog.vue): missing
// cells (blank, or a missing code of the variable's definitions), the smallest and largest values, and the
// outliers of rStats.js `boxplotStats` (its `out`; Studio does not define its own outlier rule). Each item
// has the row index and row ID so that the worksheet can show the cell.
import { isUserMissing } from './data-definitions.js';

/** At most this many cells of each kind are listed (the counts are always complete). */
export const NOTABLE_LIMIT = 5;

const isBlank = (value) => value === null || value === undefined || value === ''
  || (typeof value === 'number' && Number.isNaN(value));

export function notableValues(variable, rows, boxplotStats = null) {
  const missing = [];
  const numbers = [];
  const numeric = ['number', 'integer'].includes(variable.type);
  rows.forEach((row, index) => {
    const value = row[variable.name];
    const item = { index, rowId: row.__rowId, value };
    if (isBlank(value) || isUserMissing(variable, value)) missing.push(item);
    else if (numeric && Number.isFinite(Number(value))) numbers.push({ ...item, value: Number(value) });
  });
  const result = {
    missingCount: missing.length, missing: missing.slice(0, NOTABLE_LIMIT),
    minCount: 0, min: [], maxCount: 0, max: [], outlierCount: 0, outliers: [],
  };
  if (!numbers.length) return result;
  let min = Infinity;
  let max = -Infinity;
  for (const { value } of numbers) { if (value < min) min = value; if (value > max) max = value; }
  const smallest = numbers.filter((item) => item.value === min);
  const largest = numbers.filter((item) => item.value === max);
  Object.assign(result, {
    minCount: smallest.length, min: smallest.slice(0, NOTABLE_LIMIT),
    maxCount: largest.length, max: largest.slice(0, NOTABLE_LIMIT),
  });
  if (boxplotStats && numbers.length >= 2) {
    const out = new Set(boxplotStats(numbers.map((item) => item.value)).out);
    const outliers = numbers.filter((item) => out.has(item.value));
    result.outlierCount = outliers.length;
    result.outliers = outliers.slice(0, NOTABLE_LIMIT);
  }
  return result;
}
