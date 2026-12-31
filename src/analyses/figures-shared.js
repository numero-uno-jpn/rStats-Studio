// What the figures of the analyses (<id>/figures.js) share. A figure is a chart of the chart builder (charts/chart-data.js):
// { id, label, kind, rows, x, y, group (columns), xCategorical, options (charts/chart-options.js), pairs (p-values for
//   brackets), note, noteFor (the note as the figure is set, where a setting changes what it says), height, payload (instead of rows and columns: what charts/types/<kind>.js draws, given or computed
//   by a function of { core, tests }), adjusted, needsPostHoc, context (what one type needs besides), source (the columns to open it with in the chart builder; none for made-up ones) }.
// It is drawn from the data kept with the result (inputSnapshot), so results saved earlier have their figures too.
import { percent } from './table-shared.js';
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
/** The level of the analysis as a setting of the figure; without one, the figure has a field for it (charts/figure-look.js). */
export const levelGiven = (key, level) => (level > 0 && level < 1 ? { [key]: String(level) } : {});

export function groupFigures({ T, rows, outcome, grouping, confLevel, brackets = {} }) {
  const used = rows.filter((row) => isNumber(row[outcome.name]) && isPresent(row[grouping.name]));
  const pointSize = pointSizeFor(used.length / Math.max(1, new Set(used.map((row) => String(row[grouping.name]))).size));
  return {
    means: { id: 'means', label: T('means'), kind: 'summary', rows: used, x: grouping, y: outcome, xCategorical: true, context: { quietPoints: true }, options: { summaryPoints: true, ...levelGiven('ciLevel', confLevel), pointSize: pointSize + 1 }, source: true, ...brackets },
    box: { id: 'box', label: T('box'), kind: 'box', rows: used, y: outcome, group: grouping, options: { boxPoints: 'all', violin: true, pointSize, legend: false }, source: true, ...brackets },
    histogram: { id: 'histogram', label: T('histogram'), kind: 'histogram', rows: used, x: outcome, group: grouping, options: {}, context: { mirrored: true }, source: true },
    qq: { id: 'qq', label: T('qq'), kind: 'qq', rows: used, x: outcome, group: grouping, options: { pointSize }, source: true },
  };
}

/** What a scatter plot with a regression line shows, as it is set: the line, its band, the range for new values, the distributions. */
export const lineNote = ({ T, locale }) => ({ band, predictionBand, bandLevel, marginal }) => {
  const level = percent(Number(bandLevel), locale);
  return [T('linePart'), band ? T('bandPart', { level }) : '', predictionBand ? T('predictionPart', { level }) : '', marginal ? T('marginalPart') : ''].filter(Boolean).join(/^(ja|zh)/.test(locale) ? '' : ' ');
};
