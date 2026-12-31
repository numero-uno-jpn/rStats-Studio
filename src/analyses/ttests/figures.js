import { columnNames } from '../../charts/chart-names.js';
import { columnOf, groupFigures, levelGiven, isNumber, madeColumn, categoryColumn, nameOf, pointSizeFor, rowsOf } from '../figures-shared.js';

/** The figures of a t-test. */
export function figures(record, { T }) {
  const { options = {}, result } = record;
  const { mode } = result.testInfo;
  const rows = rowsOf(record);
  const outcome = columnOf(record, options.outcomeVariable);
  if (!rows || !outcome) return [];
  const { values } = result;
  const nullValue = Number(values.nullValue ?? 0);
  if (mode === 'independent') {
    const grouping = columnOf(record, options.groupVariable);
    if (!grouping) return [];
    const [group1, group2] = result.groups;
    return Object.values(groupFigures({ T, rows, outcome, grouping, confLevel: values.confLevel, brackets: { pairs: [{ group1, group2, pValue: values.pValue }] } }));
  }
  if (mode === 'oneSample') {
    const used = rows.filter((row) => isNumber(row[outcome.name]));
    const all = madeColumn('__all', '\u00a0', { type: 'text', role: 'nominal' });
    return [
      { id: 'means', label: T('means'), kind: 'summary', rows: used.map((row) => ({ ...row, __all: nameOf(outcome) })), x: all, y: outcome, xCategorical: true, options: { summaryPoints: true, ciLevel: String(values.confLevel), pointSize: pointSizeFor(used.length) + 1, refY: nullValue } },
      { id: 'histogram', label: T('histogram'), kind: 'histogram', rows: used, x: outcome, options: { normalCurve: true, opacity: 0.6, refX: nullValue }, source: true },
      { id: 'qq', label: T('qq'), kind: 'qq', rows: used, x: outcome, options: {}, source: true },
    ];
  }
  const paired = columnOf(record, options.pairedVariable);
  if (!paired) return [];
  return pairedFigures({ T, rows, columns: [outcome, paired], confLevel: values.confLevel, nullValue, pValue: values.pValue });
}

/** The same subjects measured twice or more: their lines, and for two measurements the differences (first − second). */
export function pairedFigures({ T, rows, columns, confLevel, nullValue = 0, pValue, kind = 'summary' }) {
  const complete = rows.filter((row) => columns.every((column) => isNumber(row[column.name])));
  const names = columnNames(columns);
  const time = categoryColumn('__time', T('measurement'), names);
  const value = madeColumn('__value', T('value'));
  const long = complete.flatMap((row, index) => columns.map((column, at) => ({ __rowId: row.__rowId, __time: names[at], __value: Number(row[column.name]), __subject: String(index) })));
  const lines = { id: 'paired', label: T('paired'), kind, rows: long, x: time, y: value, xCategorical: true,
    options: { subjectBy: '__subject', ...levelGiven('ciLevel', confLevel), pointSize: 4 },
    ...(columns.length === 2 && Number.isFinite(pValue) ? { pairs: [{ group1: names[0], group2: names[1], pValue }] } : {}) };
  if (columns.length !== 2) return [lines];
  const difference = madeColumn('__difference', `${names[0]} − ${names[1]}`);
  const differences = complete.map((row) => ({ __rowId: row.__rowId, __difference: Number(row[columns[0].name]) - Number(row[columns[1].name]) }));
  return [lines,
    { id: 'differences', label: T('differences'), kind: 'histogram', rows: differences, x: difference, options: { normalCurve: true, opacity: 0.6, refX: nullValue } },
    { id: 'differencesQq', label: T('differencesQq'), kind: 'qq', rows: differences, x: difference, options: {} }];
}
