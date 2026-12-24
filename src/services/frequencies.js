// Encode labels as integer codes (a data representation step only), then delegate all counts
// to rStats.js table(). This module must not implement frequency statistics itself.
export function buildFrequencyTable(values, table, { levels: levelOrder = null } = {}) {
  if (typeof table !== 'function') throw new TypeError('The function table() is required for categorical summaries.');
  const keyOf = (value) => typeof value + ':' + String(value);
  const distinct = [...new Map(values.filter((value) => !isMissingValue(value)).map((value) => [keyOf(value), value])).values()];
  // Numbers by size, then words by their characters: not as the rows bring them (services/data-definitions.js orderedLevels).
  const numbers = distinct.filter((value) => typeof value === 'number').sort((a, b) => a - b);
  const ordered = [...numbers, ...distinct.filter((value) => typeof value !== 'number').sort()];
  const levels = ordered.map(String);
  const codesByKey = new Map(ordered.map((value, index) => [keyOf(value), index + 1]));
  const codes = values.map((value) => (isMissingValue(value) ? NaN : codesByKey.get(keyOf(value))));
  const result = table(codes, { useNA: 'always' });
  const rows = [];
  let missing = 0;
  for (let index = 0; index < result.values.length; index += 1) {
    const code = result.values[index];
    const count = result.counts[index];
    if (Number.isNaN(code)) {
      missing = count;
      continue;
    }
    const level = levels[code - 1];
    if (level === undefined) continue;
    rows.push({ level, count, percent: null });
  }
  if (levelOrder?.length) {
    const present = new Set(rows.map((row) => row.level));
    for (const level of levelOrder.map(String)) if (!present.has(level)) rows.push({ level, count: 0, percent: null });
    const rank = new Map(levelOrder.map((level, index) => [String(level), index]));
    const position = (row) => rank.get(row.level) ?? levelOrder.length + levels.indexOf(row.level);
    rows.sort((a, b) => position(a) - position(b));
  }
  const n = rows.reduce((total, row) => total + row.count, 0);
  for (const row of rows) row.percent = n ? (row.count / n) * 100 : null;
  return { n, missing, rows };
}

const isMissingValue = (value) => value === null || value === undefined || value === ''
  || (typeof value === 'number' && Number.isNaN(value));

/**
 * The order of a column's categories for display: the order defined in the data definitions (variable.levels),
 * or, for an ordinal column without one, the natural order of its values (numbers by size, text as text with
 * numbers inside compared by value). null for a nominal column without a defined order (shown by count).
 */
export function categoryLevels(variable, values) {
  if (variable?.levels?.length) return variable.levels.map(String);
  if (variable?.role !== 'ordinal') return null;
  const distinct = [...new Set(values.filter((value) => !isMissingValue(value)).map(String))];
  const numeric = distinct.every((value) => Number.isFinite(Number(value)));
  return distinct.sort(numeric ? (a, b) => Number(a) - Number(b) : (a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/** Frequency rows in the order of `levels` (rows not listed keep their order after the listed ones). */
export function orderFrequencyRows(rows, levels) {
  if (!levels?.length) return rows.slice();
  const rank = new Map(levels.map((level, index) => [String(level), index]));
  return rows.map((row, index) => ({ row, index }))
    .sort((a, b) => (rank.get(String(a.row.level)) ?? levels.length + a.index) - (rank.get(String(b.row.level)) ?? levels.length + b.index))
    .map(({ row }) => row);
}

/** Where an ordered category's bar sits in the colour ramp (0 for the first to 1 for the last): charts/theme-colors.js orderedColor. */
export function orderedPosition(index, count) {
  return count > 1 ? index / (count - 1) : 1;
}
