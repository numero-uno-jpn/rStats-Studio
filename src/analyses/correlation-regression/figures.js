import { columnOf, isNumber, pointSizeFor, rowsOf } from '../figures-shared.js';

/** The points of the two columns, with their distributions: a line for Pearson's r, a smooth curve for the rank correlations. */
export function correlationFigures(record, { T }) {
  const { options = {}, result } = record;
  const rows = rowsOf(record);
  const [y, x] = [columnOf(record, options.outcomeVariable), columnOf(record, options.predictorVariable)];
  if (!rows || !x || !y || !result.correlationInfo) return [];
  const used = rows.filter((row) => isNumber(row[x.name]) && isNumber(row[y.name]));
  const pearson = result.correlationInfo.method === 'pearson';
  return [{ id: 'scatter', label: T('scatter'), kind: 'scatter', rows: used, x, y, source: true, note: T(pearson ? 'lineNote' : 'smoothNote'),
    options: { ...(pearson ? { trend: true, band: true } : { smooth: true }), marginal: true, pointSize: pointSizeFor(used.length) } }];
}

/** A regression on one numeric column: the points with the line, its confidence band and the prediction band. */
export function regressionFigures(record, { T }) {
  const { options = {}, result } = record;
  if (result.kind !== 'regression' || String(options.regressionFormula ?? '').trim() || options.regressionWeights || options.regressionIntercept === false || result.robust) return [];
  const rows = rowsOf(record);
  const [y, x] = [columnOf(record, options.outcomeVariable), columnOf(record, options.predictorVariable)];
  if (!rows || !x || !y) return [];
  const used = rows.filter((row) => isNumber(row[x.name]) && isNumber(row[y.name]));
  return [{ id: 'scatter', label: T('scatter'), kind: 'scatter', rows: used, x, y, source: true, note: T('predictionNote'),
    options: { trend: true, band: true, predictionBand: true, pointSize: pointSizeFor(used.length) } }];
}
