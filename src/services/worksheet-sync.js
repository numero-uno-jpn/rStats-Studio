import { isComputed } from './transforms/derived-columns.js';
import { isPlainNumber } from './transforms/number-text.js';

/**
 * The rows after an edit of the grid. A cell that still shows its value keeps it as it is stored (a missing value does not
 * become ""); an emptied one is missing. Text in a numeric column stays text here (useDatasetEditing decides about it).
 */
export function mergeWorksheetRows(cells, variables, previousRows = []) {
  const previousById = new Map(previousRows.map((row) => [row.__rowId, row]));
  return cells.map((values) => {
    const rowId = values[0];
    const previous = previousById.get(rowId);
    const row = previous ? { ...previous } : { __rowId: rowId };
    row.__rowId = rowId;
    const importMeta = { ...(previous?.__importMeta || {}) };
    variables.forEach((variable, columnIndex) => {
      // A column made from others or from a result is computed, never read from the grid (which may still show its last values).
      if (isComputed(variable)) { row[variable.name] ??= null; return; }
      const rawValue = values[columnIndex + 1] ?? '';
      const previousValue = previous?.[variable.name] ?? null;
      const typed = String(rawValue).normalize('NFKC').trim();
      let value;
      if (previous && String(previousValue ?? '') === String(rawValue)) value = previousValue;
      else if (rawValue === '') value = null;
      else if (!['number', 'integer'].includes(variable.type)) value = String(rawValue);
      else if (typed === '') value = null;
      else value = isPlainNumber(typed) && Number.isFinite(Number(typed)) ? Number(typed) : String(rawValue);
      if (!Object.is(value, previousValue)) delete importMeta[variable.id];
      row[variable.name] = value;
    });
    if (Object.keys(importMeta).length) row.__importMeta = importMeta;
    else delete row.__importMeta;
    return row;
  });
}
