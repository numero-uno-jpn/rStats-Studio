// The numbers the worksheet shows beside the rows a result was calculated from, for "row n" in its charts: the row filter and
// empty cells leave rows out, so the place of a point among the rows used is not its row in the worksheet.
import { rowsOf } from './figures-shared.js';

const UNKNOWN = '—';

/**
 * The worksheet's numbers (from 1) of the rows given to the analysis, after the row filter; null when they are not known.
 * `current`: the data in the worksheet now. Their rows may have been sorted since, which leaves the result as it is.
 */
export function inputRowNumbers(record, current) {
  const rows = rowsOf(record);
  if (rows) {
    const sheet = current?.id && current.id === record.datasetId ? current : record.inputSnapshot.dataset;
    const numbers = new Map(sheet.rows.map((row, index) => [row.__rowId, index + 1]));
    return rows.map((row) => numbers.get(row.__rowId) ?? UNKNOWN);
  }
  const info = record.dataDefinitions;
  return info && info.excludedByFilter === 0 ? Array.from({ length: info.totalRows }, (_, index) => index + 1) : null;
}

/** Those of the rows in a fitted model, in its order: `fit.naAction.omitted` are the places left out for a missing value. */
export function fittedRowNumbers(record, fit, current) {
  const count = fit?.fittedValues?.length ?? 0;
  const input = inputRowNumbers(record, current);
  const omitted = new Set(fit?.naAction?.omitted ?? []);
  const used = input?.filter((_, index) => !omitted.has(index));
  if (used?.length === count) return used;
  return input?.length === count ? input : Array(count).fill(UNKNOWN);
}

/** The rows given to the analysis that have a number in all of the columns: { rows, places, names }; null when they are not known. */
export function completeRows(record, columnIds) {
  const input = rowsOf(record);
  const names = columnIds.map((id) => record.inputSnapshot?.dataset?.variables?.find((variable) => variable.id === id)?.name);
  if (!input || !names.length || !names.every(Boolean)) return null;
  const places = [...input.keys()].filter((index) => names.every((name) => ![null, undefined, ''].includes(input[index][name]) && Number.isFinite(Number(input[index][name]))));
  return { rows: places.map((index) => input[index]), places, names };
}

/** The numbers of the rows with a number in all of the columns, when there are `count` of them. */
export function completeRowNumbers(record, columnIds, count, current) {
  const input = inputRowNumbers(record, current);
  const used = completeRows(record, columnIds)?.places.map((index) => input[index]) ?? [];
  return used.length === count ? used : Array(count).fill(UNKNOWN);
}
