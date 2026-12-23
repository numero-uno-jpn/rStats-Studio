import { columnOf, isNumber, madeColumn, pointSizeFor, rowsOf } from '../figures-shared.js';

/** The distribution of a numeric column. */
export function figures(record, { T }) {
  const rows = rowsOf(record);
  const variable = columnOf(record, record.options?.analysisVariable);
  if (!rows || !variable) return [];
  const used = rows.filter((row) => isNumber(row[variable.name]));
  const pointSize = pointSizeFor(used.length);
  const place = madeColumn('__place', T('place'));
  const ordered = [...used].sort((a, b) => a[variable.name] - b[variable.name]).map((row, index) => ({ ...row, __place: index + 1 }));
  return [
    { id: 'histogram', label: T('histogram'), kind: 'histogram', rows: used, x: variable, options: { normalCurve: true, opacity: 0.6 }, source: true },
    { id: 'box', label: T('box'), kind: 'box', rows: used, y: variable, options: { boxPoints: 'all', violin: true, boxMean: 'mean', pointSize }, source: true },
    { id: 'qq', label: T('qq'), kind: 'qq', rows: used, x: variable, options: { pointSize }, source: true },
    { id: 'ecdf', label: T('ecdf'), kind: 'ecdf', rows: used, x: variable, options: {}, source: true },
    { id: 'ordered', label: T('ordered'), kind: 'scatter', rows: ordered, x: place, y: variable, options: { pointSize } },
  ];
}
