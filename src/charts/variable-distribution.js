// The charts of one column in the column details (components/VariableDistributionCharts.vue): the histogram,
// the normal Q-Q plot, the box plot with every point, the empirical CDF and, for categories, the counts. The
// data come from rStats.js /plot (histPlotData, qqPlotData, boxplotData, ecdfPlotData) and the normal curves
// from rStats.js dnorm / pnorm; these functions only lay them out (colours come from PlotChart's context).

import { orderedColor } from './theme-colors.js';

const accent = (context) => context.colors?.series?.[1] ?? 'currentColor';
// The same colours as the mini histograms of the worksheet: numeric green, categorical blue.
const numeric = (context) => context.colors?.numeric || 'currentColor';
const categorical = (context) => context.colors?.categorical || 'currentColor';

/** data: { bars: [{ x0, x1, count }], normal: [{ x, y }] | null (as counts), xLabel, yLabel } */
export function histogramNormalSpec(Plot, context, data) {
  return {
    marginLeft: 48, marginBottom: 40, grid: true,
    x: { label: data.xLabel, nice: true },
    y: { label: data.yLabel, nice: true },
    marks: [
      Plot.rectY(data.bars, { x1: 'x0', x2: 'x1', y: 'count', fill: numeric(context), fillOpacity: 0.85, insetLeft: 0.5, insetRight: 0.5, tip: true }),
      ...(data.normal ? [Plot.line(data.normal, { x: 'x', y: 'y', stroke: accent(context), strokeWidth: 2 })] : []),
      Plot.ruleY([0]),
    ],
  };
}

/** data: { points: [{ x, y }], line: [{ x, y }], xLabel, yLabel } */
export function normalQqSpec(Plot, context, data) {
  return {
    marginLeft: 48, marginBottom: 40, grid: true,
    x: { label: data.xLabel, nice: true },
    y: { label: data.yLabel, nice: true },
    marks: [
      Plot.line(data.line, { x: 'x', y: 'y', stroke: accent(context), strokeWidth: 1.5 }),
      Plot.dot(data.points, { x: 'x', y: 'y', fill: numeric(context), r: 2.5, crowd: true, tip: true }),
    ],
  };
}

/**
 * A horizontal box plot with every value as a dot spread vertically (so that repeated values stay visible) and
 * the mean ± SD. data: { box: { lower, q1, median, q3, upper }, outliers: [number], points: [{ value, offset }],
 * mean, sd, xLabel }. offset is in [-1, 1].
 */
export function boxPointsSpec(Plot, context, data) {
  const { box } = data;
  const band = [{ x1: box.q1, x2: box.q3 }];
  const meanSd = Number.isFinite(data.mean) && Number.isFinite(data.sd) ? [{ x1: data.mean - data.sd, x2: data.mean + data.sd, mean: data.mean }] : [];
  return {
    marginLeft: 16, marginBottom: 40, grid: true,
    x: { label: data.xLabel, nice: true },
    y: { domain: [-1.6, 1.6], axis: null },
    marks: [
      Plot.ruleY([0], { x1: box.lower, x2: box.upper, stroke: 'currentColor' }),
      Plot.rect(band, { x1: 'x1', x2: 'x2', y1: -0.7, y2: 0.7, fill: numeric(context), fillOpacity: 0.15, stroke: numeric(context) }),
      Plot.ruleX([box.median], { y1: -0.7, y2: 0.7, stroke: 'currentColor', strokeWidth: 2 }),
      Plot.dot(data.points, { x: 'value', y: (d) => d.offset * 0.6, r: 2, fill: numeric(context), fillOpacity: 0.7, crowd: true, tip: true }),
      Plot.dot(data.outliers.map((value) => ({ value })), { x: 'value', y: 0, r: 3.5, stroke: accent(context), strokeWidth: 1.5 }),
      ...meanSd.flatMap((item) => [
        Plot.ruleY([1.15], { x1: item.x1, x2: item.x2, stroke: accent(context), strokeWidth: 1.5 }),
        Plot.dot([item], { x: 'mean', y: 1.15, r: 3.5, fill: accent(context) }),
      ]),
    ],
  };
}

/** data: { steps: [{ x, y }], normal: [{ x, y }] | null, xLabel, yLabel } */
export function ecdfNormalSpec(Plot, context, data) {
  return {
    marginLeft: 48, marginBottom: 40, grid: true,
    x: { label: data.xLabel, nice: true },
    y: { label: data.yLabel, domain: [0, 1] },
    marks: [
      ...(data.normal ? [Plot.line(data.normal, { x: 'x', y: 'y', stroke: accent(context), strokeWidth: 2 })] : []),
      Plot.line(data.steps, { x: 'x', y: 'y', curve: 'step-after', stroke: numeric(context), strokeWidth: 1.5, tip: true }),
    ],
  };
}

/** data: { rows: [{ level, count, position }], xLabel, yLabel } (in the order given; position 0-1 for ordered categories, else null) */
export function categoryCountsSpec(Plot, context, data) {
  return {
    marginLeft: 48, marginBottom: 52, grid: true,
    x: { label: data.xLabel, domain: data.rows.map((row) => String(row.level)), tickRotate: data.rows.length > 8 ? -35 : 0 },
    y: { label: data.yLabel, nice: true },
    marks: [
      Plot.barY(data.rows, {
        x: (row) => String(row.level), y: 'count', tip: true,
        fill: (row) => (row.position == null ? categorical(context) : orderedColor(context.colors?.orderedLow, categorical(context), row.position)),
        stroke: (row) => (row.position == null ? 'none' : context.colors?.orderedOutline || 'none'),
      }),
      Plot.ruleY([0]),
    ],
  };
}
