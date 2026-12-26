// What the figures of the analyses (<id>/figures.js) share. A figure is a chart of the chart builder (charts/chart-data.js):
// { id, label, kind, rows, x, y, group (columns), xCategorical, options (charts/chart-options.js), pairs (p-values for
//   brackets), note, height, payload (instead of rows and columns: what charts/types/<kind>.js draws, given or computed
//   by a function of { core, tests }), adjusted, needsPostHoc, context (what one type needs besides), source (the columns to open it with in the chart builder; none for made-up ones) }.
// It is drawn from the data kept with the result (inputSnapshot), so results saved earlier have their figures too.
import { buildAnalysisDataset } from '../services/data-definitions.js';

/** The rows the analysis used: after the row filter and the user-missing codes. Null for a result without its data. */
export function rowsOf(record) {
  const dataset = record.inputSnapshot?.dataset;
  return dataset?.rows && dataset.variables ? buildAnalysisDataset(dataset).dataset.rows : null;
}
export const columnOf = (record, id) => record.inputSnapshot?.dataset?.variables?.find((item) => item.id === id);
export const isPresent = (value) => value !== null && value !== undefined && value !== '';
export const isNumber = (value) => isPresent(value) && Number.isFinite(Number(value));
export const nameOf = (variable) => variable.label || variable.name;
/** A column made for a figure, not one of the data. */
export const madeColumn = (name, label, more = {}) => ({ id: `figure:${name}`, name, label, type: 'number', role: 'continuous', ...more });
export const categoryColumn = (name, label, levels) => madeColumn(name, label, { type: 'text', role: 'nominal', levels });
/** Smaller points where a group has many. */
export const pointSizeFor = (n) => (n > 500 ? 1.5 : n > 200 ? 2 : 3);

/** Means, box plot, histogram and Q–Q plot of a numeric column by group. */
export function groupFigures({ T, rows, outcome, grouping, confLevel = 0.95, brackets = {} }) {
  const used = rows.filter((row) => isNumber(row[outcome.name]) && isPresent(row[grouping.name]));
  const pointSize = pointSizeFor(used.length / Math.max(1, new Set(used.map((row) => String(row[grouping.name]))).size));
  return {
    means: { id: 'means', label: T('means'), kind: 'summary', rows: used, x: grouping, y: outcome, xCategorical: true, context: { quietPoints: true }, options: { summaryPoints: true, ciLevel: String(confLevel), pointSize: pointSize + 1 }, source: true, ...brackets },
    box: { id: 'box', label: T('box'), kind: 'box', rows: used, y: outcome, group: grouping, options: { boxPoints: 'all', violin: true, pointSize, legend: false }, source: true, ...brackets },
    histogram: { id: 'histogram', label: T('histogram'), kind: 'histogram', rows: used, x: outcome, group: grouping, options: {}, context: { mirrored: true }, source: true },
    qq: { id: 'qq', label: T('qq'), kind: 'qq', rows: used, x: outcome, group: grouping, options: { pointSize }, source: true },
  };
}
