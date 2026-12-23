// What the chart types (charts/types/) share: the order of a column's groups, and the shape of points.
import { categoryLevels } from '../services/frequencies.js';

/** The groups' values (as text) in the column's own order: an ordered column's levels, else natural order; only those in the rows. */
export function groupLevels(variable, rows) {
  const values = [...new Set(rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '').map(String))];
  return categoryLevels(variable, values)?.filter((level) => values.includes(level)) ?? values.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/** The group column's own values (a number stays a number, as in the rows the points are drawn from) in its order. */
export const rawGroups = (variable, rows) => groupLevels(variable, rows).map((level) => rows.find((row) => String(row[variable.name]) === level)[variable.name]);

/** A column as charts/chart-targets.js needs it. */
export const asColumn = (variable) => ({ name: variable.name, numeric: ['number', 'integer'].includes(variable.type) });

// Symbols drawn with a line only (no fill): their colour goes to the stroke.
const STROKE_SYMBOLS = ['times'];

/**
 * A dot mark's channels with the points' shape (settings "pointShape"), or one shape per group (a column given as
 * `byGroup`, Plot's symbol scale, filled shapes).
 */
export function shaped(channels, shape, byGroup) {
  if (byGroup) return { ...channels, symbol: byGroup };
  if (!shape || shape === 'circle') return channels;
  if (!STROKE_SYMBOLS.includes(shape)) return { ...channels, symbol: shape };
  const { fill, fillOpacity, ...rest } = channels;
  return { ...rest, symbol: shape, fill: 'none', stroke: fill, strokeOpacity: fillOpacity, strokeWidth: 1.5 };
}
