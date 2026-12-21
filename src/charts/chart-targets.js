// What a right-click on a chart builder's chart points at (the element Plot gives as the chart's `value`): the rows it
// stands for and, where they can be written as one, the row-filter condition for them (services/row-filter.js).
//   scatter / line: the nearest point → its row (no condition: a row cannot be named in an expression)
//   bar / summary: a bar or a centre → the rows of its category (and group)
//   histogram: a bar → the rows in its cell (x0, x1], the first cell including its lower end, as R's hist does
//   box: a box → the rows of its category and group (all rows when the plot has neither)
// A panel's condition (the panel column's value) is added. Other chart types (curves) do not point at rows.
import { quoteColumnName } from '../services/row-filter.js';

/** A value as an expression literal: a number for a numeric column, else a quoted text (escaped as the parser reads it). */
function literal(value, numeric) {
  return numeric && Number.isFinite(Number(value)) ? String(Number(value)) : JSON.stringify(String(value));
}

/** `column == value` for a column { name, numeric }. */
export function equalsCondition(column, value) {
  return `${quoteColumnName(column.name)} == ${literal(value, column.numeric)}`;
}

const and = (...parts) => parts.filter(Boolean).join(' & ');

/**
 * The target of a chart element: { rowIds, condition (or null), single } or null when the element stands for no rows.
 * `payload`: the chart's data with `rows` (the rows it was drawn from, each with __rowId), `columns` ({ x, group }:
 * { name, numeric }), `facetCondition` (a panel's) and, for a histogram, `firstEdge`.
 */
export function chartTarget(payload, datum) {
  if (!payload || datum === null || datum === undefined || typeof datum !== 'object') return null;
  const rows = payload.rows ?? [];
  const { x, group } = payload.columns ?? {};
  const same = (row, column, value) => String(row[column.name]) === String(value);
  const withGroup = (row) => !group || datum.group === null || datum.group === undefined || same(row, group, datum.group);
  const groupCondition = group && datum.group !== null && datum.group !== undefined ? equalsCondition(group, datum.group) : null;
  let picked;
  let condition = null;
  if (payload.kind === 'scatter' || payload.kind === 'line') {
    if (datum.__rowId === undefined) return null;
    return { rowIds: [datum.__rowId], condition: null, single: true };
  } else if ((payload.kind === 'bar' || payload.kind === 'summary') && x && datum.x !== undefined) {
    picked = rows.filter((row) => same(row, x, datum.x) && withGroup(row));
    condition = and(equalsCondition(x, datum.x), groupCondition);
  } else if (payload.kind === 'histogram' && x && Number.isFinite(datum.x0) && Number.isFinite(datum.x1)) {
    const first = datum.x0 === payload.firstEdge;
    picked = rows.filter((row) => {
      const value = Number(row[x.name]);
      return Number.isFinite(value) && (first ? value >= datum.x0 : value > datum.x0) && value <= datum.x1 && withGroup(row);
    });
    const name = quoteColumnName(x.name);
    condition = and(`${name} ${first ? '>=' : '>'} ${datum.x0}`, `${name} <= ${datum.x1}`, groupCondition);
  } else if (payload.kind === 'box' && (datum.group !== undefined || datum.x !== undefined)) {
    // The box's category (when the plot has an X column) and group.
    picked = rows.filter((row) => (!x || same(row, x, datum.x)) && withGroup(row));
    condition = and(x ? equalsCondition(x, datum.x) : null, groupCondition);
  } else {
    return null;
  }
  return { rowIds: picked.map((row) => row.__rowId), condition: and(payload.facetCondition, condition) || null, single: picked.length === 1 };
}
