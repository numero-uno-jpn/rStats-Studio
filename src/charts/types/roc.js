// ROC curve of a predictor for an outcome of two levels (rStats.js roc and rocPlotData).
import { percent } from '../../analyses/table-shared.js';
import { resultTableText } from '../../i18n/result-tables.js';
import { loadRStatsArea, loadRStatsPlot } from '../../services/rstats.js';

export async function data({ data, xVariable, yVariable, t, rt, rocDirection, resultLocale, positiveLevel, responseLevels, aucInFigure, aucLevel = 0.95 }) {
  let layers;
  let xLabel = xVariable?.label || xVariable?.name || '';
  let yLabel = yVariable?.label || yVariable?.name || '';
  let xScaleValues;
  let yScaleValues;
  let summary;
  if (!xVariable || !yVariable) throw new Error(t('rocNeedsPredictor'));
  const observedLevels = responseLevels;
  if (observedLevels.length !== 2) throw new Error(t('rocNeedsBinaryOutcome'));
  if (!positiveLevel || !observedLevels.includes(positiveLevel)) throw new Error(t('rocNeedsBinaryOutcome'));
  const controlLevel = observedLevels.find((level) => level !== positiveLevel);
  const response = data.map((row) => row[xVariable.name] === null ? null : String(row[xVariable.name]));
  const predictor = data.map((row) => row[yVariable.name] === null ? NaN : Number(row[yVariable.name]));
  const rStatsTestModule = await loadRStatsArea('tests');
  const rStatsPlotModule = await loadRStatsPlot();
  const fit = rStatsTestModule.roc(response, predictor, { levels: [controlLevel, positiveLevel], direction: rocDirection === 'higher' ? '<' : rocDirection === 'lower' ? '>' : 'auto' });
  const rocData = rStatsPlotModule.rocPlotData(fit);
  layers = { diagonal: rocData.layers.diagonal, curve: rocData.layers.curve, best: rocData.layers.best };
  xLabel = rt('falsePositiveRate');
  yLabel = rt('sensitivity');
  xScaleValues = rocData.layers.curve.map((point) => Number(point.x));
  yScaleValues = rocData.layers.curve.map((point) => Number(point.y));
  summary = rt('auc') + ': ' + Number(rocData.meta.auc).toFixed(3);
  if (aucInFigure) {
    const { confInt, confLevel } = rStatsTestModule.ciAuc(fit, { confLevel: aucLevel });
    layers.auc = [summary, ...(confInt?.every(Number.isFinite) ? [`${resultTableText(resultLocale ?? 'en')('ci', { level: percent(confLevel, resultLocale ?? 'en') })}: ${confInt.map((value) => value.toFixed(3)).join('–')}`] : [])];
  }
  return { layers, xLabel, yLabel, xScaleValues, yScaleValues, summary };
}

export function draw({ Plot, context, layers, r, strokeWidth, opacity, ink }) {
  let marks = [];
  marks = [
    Plot.line(layers.diagonal, { x: 'x', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45, strokeDasharray: '4,4' }),
    Plot.line(layers.curve, { x: 'x', y: 'y', stroke: ink, strokeWidth, strokeOpacity: opacity, tip: true }),
    Plot.dot(layers.best, { x: 'x', y: 'y', fill: ink, r: r + 1 }),
  ];
  if (!layers.auc) return { marks };
  // In a figure of a result: a square, with the area under the curve in it.
  const side = Math.max(200, context.height - 72);
  marks.push(Plot.text([layers.auc.join('\n')], { className: 'figure-value', text: (d) => d, frameAnchor: 'bottom-right', dx: -10, dy: -10, lineHeight: 1.4, fill: 'currentColor' }));
  return { marks, extra: { marginRight: Math.max(20, context.width - 72 - side) } };
}

export function table({ layers, xLabel, yLabel }) {
  return { columns: [{ key: 'x', label: xLabel }, { key: 'y', label: yLabel }], rows: layers.curve };
}
