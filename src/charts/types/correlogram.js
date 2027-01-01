// Autocorrelation, partial and cross-correlation of series (rStats.js acf, pacf, ccf and acfPlotData).
import { chartKindText } from '../../i18n/chart-kinds.js';
import { loadRStatsArea, loadRStatsPlot } from '../../services/rstats.js';

/** What the bars show, as a key of the messages: the plot data of rStats.js call all of them "ACF" or "Partial ACF". */
export const correlationName = (fn, type) => (fn === 'pacf' || type === 'partial' ? 'pacfPlot'
  : fn === 'ccf' ? (type === 'covariance' ? 'crossCovariance' : 'crossCorrelation') : type === 'covariance' ? 'autocovariance' : 'acfPlot');

/** The engine stops at a missing value if told so, in English and without saying what to do. */
function stopAtMissing(values, { naAction, t, locale }) {
  if (naAction === 'fail' && values.some(Number.isNaN)) throw new Error(chartKindText(locale)('text.missingStops', { setting: t('missingValues'), choice: t('missingPairwise') }));
}

async function crossCorrelation({ data, locale, xVariable, yVariable, t, rt, acfType, naAction, lagMax }) {
  let layers;
  let xLabel = xVariable?.label || xVariable?.name || '';
  let yLabel = yVariable?.label || yVariable?.name || '';
  let needsNumericX;
  let xScaleValues;
  let yScaleValues;
  let summary;
  if (!xVariable || !yVariable || xVariable.id === yVariable.id) throw new Error(t('chartNeedsTwoNumeric'));
  const xValues = data.map((row) => row[xVariable.name] === null ? NaN : Number(row[xVariable.name]));
  const yValues = data.map((row) => row[yVariable.name] === null ? NaN : Number(row[yVariable.name]));
  if (xValues.filter(Number.isFinite).length < 2 || yValues.filter(Number.isFinite).length < 2) throw new Error(t('chartNeedsTwoObservations'));
  stopAtMissing([...xValues, ...yValues], { naAction, t, locale });
  const lagValue = Number(lagMax);
  const lagOption = Number.isInteger(lagValue) && lagValue > 0 ? { lagMax: lagValue } : {};
  const rStatsTimeseriesModule = await loadRStatsArea('timeseries');
  const rStatsPlotModule = await loadRStatsPlot();
  const fit = rStatsTimeseriesModule.ccf(xValues, yValues, { type: acfType, naAction: naAction, ...lagOption });
  const correlationData = rStatsPlotModule.acfPlotData(fit);
  layers = { band: correlationData.layers.band, bars: correlationData.layers.bars };
  xLabel = rt('lag');
  yLabel = rt(correlationName('ccf', acfType));
  xScaleValues = correlationData.layers.bars.map((point) => Number(point.lag));
  yScaleValues = correlationData.layers.bars.map((point) => Number(point.acf)).concat(correlationData.layers.band.flatMap((point) => [Number(point.lower), Number(point.upper)]));
  needsNumericX = true;
  summary = rt('observationsUsed') + ': ' + fit.nUsed;
  return { layers, xLabel, yLabel, needsNumericX, xScaleValues, yScaleValues, summary };
}

async function autocorrelation({ kind, data, locale, xVariable, yVariable, t, rt, acfType, naAction, lagMax }) {
  let layers;
  let xLabel = xVariable?.label || xVariable?.name || '';
  let yLabel = yVariable?.label || yVariable?.name || '';
  let needsNumericX;
  let xScaleValues;
  let yScaleValues;
  let summary;
  if (!xVariable) throw new Error(t('chartNeedsNumericX'));
  const values = data.map((row) => row[xVariable.name] === null ? NaN : Number(row[xVariable.name]));
  if (values.filter(Number.isFinite).length < 2) throw new Error(t('chartNeedsTwoObservations'));
  stopAtMissing(values, { naAction, t, locale });
  const lagValue = Number(lagMax);
  const lagOption = Number.isInteger(lagValue) && lagValue > 0 ? { lagMax: lagValue } : {};
  const rStatsTimeseriesModule = await loadRStatsArea('timeseries');
  const rStatsPlotModule = await loadRStatsPlot();
  const fit = kind === 'acf'
    ? rStatsTimeseriesModule.acf(values, { type: acfType, naAction: naAction, ...lagOption })
    : rStatsTimeseriesModule.pacf(values, { naAction: naAction, ...lagOption });
  const correlationData = rStatsPlotModule.acfPlotData(fit);
  layers = { band: correlationData.layers.band, bars: correlationData.layers.bars };
  xLabel = rt('lag');
  yLabel = rt(correlationName(kind, fit.type));
  xScaleValues = correlationData.layers.bars.map((point) => Number(point.lag));
  yScaleValues = correlationData.layers.bars.map((point) => Number(point.acf)).concat(correlationData.layers.band.flatMap((point) => [Number(point.lower), Number(point.upper)]));
  needsNumericX = true;
  summary = rt('observationsUsed') + ': ' + fit.nUsed;
  return { layers, xLabel, yLabel, needsNumericX, xScaleValues, yScaleValues, summary };
}

export const data = (context) => (context.kind === 'ccf' ? crossCorrelation(context) : autocorrelation(context));

export function draw({ Plot, layers, strokeWidth, opacity, ink }) {
  let marks = [];
  marks = [
    Plot.areaY(layers.band, { x: 'lag', y1: 'lower', y2: 'upper', fill: ink, fillOpacity: 0.12 }),
    Plot.ruleX(layers.bars, { x: 'lag', y1: 0, y2: 'acf', stroke: ink, strokeWidth, strokeOpacity: opacity, tip: true }),
    Plot.ruleY([0]),
  ];
  return { marks };
}

export function table({ layers, xLabel, yLabel }) {
  return { columns: [{ key: 'lag', label: xLabel }, { key: 'acf', label: yLabel }], rows: layers.bars };
}
