import { percent } from '../table-shared.js';
import { estimateText } from '../contingency/figures.js';
import { regressionTables } from './table.js';
import { columnOf, isNumber, lineNote, pointSizeFor, rowsOf } from '../figures-shared.js';

/** The points of the two columns, with their distributions: a line for Pearson's r, a smooth curve for the rank correlations. */
export function correlationFigures(record, { T, locale }) {
  const { options = {}, result } = record;
  const rows = rowsOf(record);
  const [y, x] = [columnOf(record, options.outcomeVariable), columnOf(record, options.predictorVariable)];
  if (!rows || !x || !y || !result.correlationInfo) return [];
  const used = rows.filter((row) => isNumber(row[x.name]) && isNumber(row[y.name]));
  const pearson = result.correlationInfo.method === 'pearson';
  const level = result.correlationInfo.confLevel ?? 0.95;
  return [{ id: 'scatter', label: T('scatter'), kind: 'scatter', rows: used, x, y, source: true, note: T(pearson ? 'lineNote' : 'smoothNote', { level: percent(level, locale) }), ...(pearson ? { noteFor: lineNote({ T, locale }) } : {}),
    options: { ...(pearson ? { trend: true, band: true, bandLevel: String(level) } : { smooth: true }), marginal: true, pointSize: pointSizeFor(used.length) } }];
}

/** The coefficients with their intervals, without the intercept: its scale is another one. */
function coefficientFigure(record, { T, W, t, format }) {
  const [{ rows }] = regressionTables(record, { T: W, t, format });
  const lines = rows.filter(({ name, estimate }) => Number.isFinite(estimate) && name !== W('intercept')).map(({ name, estimate, interval }) => {
    const item = { name, estimate, lower: interval[0], upper: interval[1] };
    return { ...item, text: estimateText(item) };
  });
  const level = Number((100 * record.result.confidenceLevel).toFixed(2));
  return lines.length ? [{ id: 'coefficients', label: T('coefficients'), kind: 'estimates', height: Math.max(180, 80 + 40 * lines.length), options: {},
    payload: { layers: { rows: lines, reference: 0, log: false }, xLabel: `${t('estimate')} (${W('ci', { level })})`, bareLabels: { xLabel: t('estimate') }, yLabel: '', numeric: true } }] : [];
}

/** The coefficients; for a regression on one numeric column also the points with the line, its confidence band and the prediction band. */
export function regressionFigures(record, tools) {
  if (record.result.kind !== 'regression') return [];
  return [...scatterFigure(record, tools), ...coefficientFigure(record, tools)];
}

function scatterFigure(record, { T, locale }) {
  const { options = {}, result } = record;
  if (result.kind !== 'regression' || String(options.regressionFormula ?? '').trim() || options.regressionWeights || options.regressionIntercept === false || result.robust) return [];
  const rows = rowsOf(record);
  const [y, x] = [columnOf(record, options.outcomeVariable), columnOf(record, options.predictorVariable)];
  if (!rows || !x || !y) return [];
  const used = rows.filter((row) => isNumber(row[x.name]) && isNumber(row[y.name]));
  return [{ id: 'scatter', label: T('scatter'), kind: 'scatter', rows: used, x, y, source: true, note: T('predictionNote', { level: percent(result.confidenceLevel, locale) }), noteFor: lineNote({ T, locale }),
    options: { trend: true, band: true, predictionBand: true, bandLevel: String(result.confidenceLevel), pointSize: pointSizeFor(used.length) } }];
}
