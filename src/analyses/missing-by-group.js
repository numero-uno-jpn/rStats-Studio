// Why rows were left out: the empty cells of each column, in each group. A row can lack several values, so the numbers of the
// columns can add up to more than the rows left out.
import { present } from '../charts/chart-names.js';

const isEmpty = (value, numeric) => !present(value) || (numeric && !Number.isFinite(Number(value)));

/** `columns`: [{ variable, numeric }]; `levels`: the groups. → { grouping, rows: [{ name, counts: [per level] }], group: rows without a group }; null when nothing is missing. */
export function missingByGroup(rows, grouping, levels, columns) {
  const own = levels.map((level) => rows.filter((row) => present(row[grouping.name]) && String(row[grouping.name]) === level));
  const lines = columns.map(({ variable, numeric }) => ({ name: variable.label || variable.name, counts: own.map((members) => members.filter((row) => isEmpty(row[variable.name], numeric)).length) }))
    .filter(({ counts }) => counts.some(Boolean));
  const group = rows.filter((row) => !present(row[grouping.name])).length;
  return lines.length || group ? { grouping: grouping.label || grouping.name, rows: lines, totals: own.map((members) => members.length), group } : null;
}

/** The rows without a group, as a note: below the table of the missing values, or below another one when only the group is missing. */
const groupNote = (missing, T) => (missing?.group ? T('missingGroup', { name: missing.grouping, n: missing.group }) : '');
export const missingGroupAlone = (missing, T) => (missing?.rows.length ? '' : groupNote(missing, T));

/** The table of it: [] when no column has missing values, or for a record of an earlier version. `named(i)`: the name of group i; the second group stands first, as in the other tables. */
export function missingTable(missing, { T, format, named }) {
  if (!missing?.rows.length) return [];
  const cell = (n, total) => (total ? `${format.number(n, 0)} (${format.number((100 * n) / total, 1)}%)` : '');
  return [{
    id: 'missing', title: T('missingByGroup'),
    columns: [{ key: 'name', label: T('variable'), type: 'text' }, ...[1, 0].map((i) => ({ key: `group${i}`, label: `${named(i)} (n = ${missing.totals[i]})`, type: 'estimate' }))],
    rows: missing.rows.map(({ name, counts }) => ({ name, group1: cell(counts[1], missing.totals[1]), group0: cell(counts[0], missing.totals[0]) })),
    notes: [groupNote(missing, T), T('missingNote')],
  }];
}
