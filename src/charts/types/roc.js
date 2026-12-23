// ROC curve of a predictor for an outcome of two levels (rStats.js roc and rocPlotData).
import { loadRStatsArea, loadRStatsPlot } from '../../services/rstats.js';

export async function data({ data, xVariable, yVariable, t, rt, rocDirection, positiveLevel, responseLevels }) {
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
  return { layers, xLabel, yLabel, xScaleValues, yScaleValues, summary };
}

export function draw({ Plot, layers, r, strokeWidth, opacity, ink }) {
  let marks = [];
  marks = [
    Plot.line(layers.diagonal, { x: 'x', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45, strokeDasharray: '4,4' }),
    Plot.line(layers.curve, { x: 'x', y: 'y', stroke: ink, strokeWidth, strokeOpacity: opacity, tip: true }),
    Plot.dot(layers.best, { x: 'x', y: 'y', fill: ink, r: r + 1 }),
  ];
  return { marks };
}

export function table({ layers, xLabel, yLabel }) {
  return { columns: [{ key: 'x', label: xLabel }, { key: 'y', label: yLabel }], rows: layers.curve };
}
