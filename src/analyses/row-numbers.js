// The numbers the worksheet shows beside the rows a result was calculated from, for "row n" in its charts: the row filter and
// empty cells leave rows out, so the place of a point among the rows used is not its row in the worksheet.
import { rowsOf } from './figures-shared.js';

const UNKNOWN = '—';

/** The worksheet's numbers (from 1) of the rows given to the analysis, after the row filter; null when they are not known. */
export function inputRowNumbers(record) {
  const rows = rowsOf(record);
  if (rows) {
    const numbers = new Map(record.inputSnapshot.dataset.rows.map((row, index) => [row.__rowId, index + 1]));
    return rows.map((row) => numbers.get(row.__rowId));
  }
  const info = record.dataDefinitions;
  return info && info.excludedByFilter === 0 ? Array.from({ length: info.totalRows }, (_, index) => index + 1) : null;
}

/** Those of the rows in a fitted model, in its order: `fit.naAction.omitted` are the places left out for a missing value. */
export function fittedRowNumbers(record, fit) {
  const count = fit?.fittedValues?.length ?? 0;
  const input = inputRowNumbers(record);
  const omitted = new Set(fit?.naAction?.omitted ?? []);
  const used = input?.filter((_, index) => !omitted.has(index));
  if (used?.length === count) return used;
  return input?.length === count ? input : Array(count).fill(UNKNOWN);
}

/** Those of the rows with a number in all of the columns, when there are `count` of them. */
export function completeRowNumbers(record, columnIds, count) {
  const input = inputRowNumbers(record);
  const rows = rowsOf(record);
  const names = columnIds.map((id) => record.inputSnapshot?.dataset?.variables?.find((variable) => variable.id === id)?.name);
  const used = rows && names.every(Boolean) ? input.filter((_, index) => names.every((name) => ![null, undefined, ''].includes(rows[index][name]) && Number.isFinite(Number(rows[index][name])))) : [];
  return used.length === count ? used : Array(count).fill(UNKNOWN);
}
