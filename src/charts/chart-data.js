// The data of one chart (chartBuilderSpec draws them): what the chart type computes from the rows, with the scales and extents.
import { CHART_TYPES } from './types/index.js';
import { CHART_KINDS } from './chart-kinds.js';
import { HORIZONTAL_KINDS } from './chart-builder.js';

const FIXED_LINEAR = ['roc', 'acf', 'pacf', 'ccf', ...Object.keys(CHART_KINDS)];
const ZERO_BASED = ['histogram', 'bar', 'acf', 'pacf', 'ccf'];
const range = (values = []) => {
  const finite = values.filter(Number.isFinite);
  return finite.length ? [finite.reduce((a, b) => Math.min(a, b)), finite.reduce((a, b) => Math.max(a, b))] : [];
};

/**
 * context: { kind, data (the rows), xVariable, yVariable, groupVariable, sizeVariable, colorVariable, xCategorical,
 *   options (charts/chart-options.js), labelVariable (names of single rows), t and locale (messages of errors), rt and resultLocale (the chart's own texts), and what one
 *   type needs: positiveLevel, responseLevels, rocDirection, acfType, naAction, lagMax }
 */
export async function chartData(context) {
  const { kind, data, options, t, colorVariable } = context;
  const { summary = '', targetRows = data, targetColumns = {}, xScaleValues = [], yScaleValues = [], needsNumericX = false, ...rest } = await CHART_TYPES[kind].data(context);
  const horizontal = HORIZONTAL_KINDS.includes(kind) && options.orientation === 'horizontal';
  const fixedLinear = FIXED_LINEAR.includes(kind);
  const validateScale = (values, scale, axis) => {
    if (scale === 'log' && values.some((value) => Number.isFinite(value) && value <= 0)) throw new Error(t('chartLogScalePositive').replace('{axis}', axis));
  };
  if (!fixedLinear) {
    // A horizontal chart's values are on the horizontal axis.
    validateScale(xScaleValues, horizontal ? 'linear' : options.xScale, t('xAxis'));
    validateScale(yScaleValues, horizontal ? options.xScale : options.yScale, horizontal ? t('xAxis') : t('yAxis'));
  }
  return {
    kind,
    ...rest,
    needsNumericX,
    xScaleType: fixedLinear ? 'linear' : options.xScale,
    yScaleType: fixedLinear ? 'linear' : options.yScale,
    colorLabel: colorVariable ? colorVariable.label || colorVariable.name : undefined,
    summary,
    // The rows behind each bar, box or cell, and their columns (charts/chart-targets.js, the right-click menu).
    rows: targetRows,
    columns: targetColumns,
    // For the panels' shared axes.
    xExtent: needsNumericX ? range(xScaleValues) : [],
    yExtent: range(yScaleValues),
    zeroBased: ZERO_BASED.includes(kind) || (kind === 'summary' && options.summaryElement === 'bar'),
  };
}

/**
 * The range panels share on one axis (`key`: 'xExtent' or 'yExtent', the values' axis), padded a little: from 0 for bars;
 * on a log scale by a factor, since below 0 there is nothing to draw. Null without values.
 */
export function sharedExtent(payloads, key, horizontal = false) {
  const values = payloads.flatMap((payload) => payload[key] ?? []).filter(Number.isFinite);
  if (!values.length) return null;
  let [min, max] = range(values);
  const scale = payloads[0][(key === 'xExtent') !== horizontal ? 'xScaleType' : 'yScaleType'];
  if (scale === 'log' && min > 0) {
    const factor = (max / min) ** 0.04 > 1 ? (max / min) ** 0.04 : 2;
    return [min / factor, max * factor];
  }
  if (key === 'yExtent' && payloads.some((payload) => payload.zeroBased)) min = Math.min(0, min);
  const pad = (max - min) * 0.04 || 1;
  // A square root has no values below 0 either.
  const from = (key === 'yExtent' && min === 0) || (scale === 'sqrt' && min >= 0 && min < pad) ? Math.min(min, 0) : min - pad;
  return [from, max + pad];
}

/** The chart's data as a table (PlotChart's "Show data as a table"). */
export const chartDataTable = (payload, groupLabel) => (payload ? CHART_TYPES[payload.kind].table(payload, groupLabel ?? payload.groupField) : { columns: [], rows: [] });
