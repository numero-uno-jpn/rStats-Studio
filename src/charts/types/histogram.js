// Histogram: rStats.js counts the cells (histPlotData), for groups in the same cells; with the normal curve and density.
import { loadRStats, loadRStatsPlot } from '../../services/rstats.js';
import { chartOptionMessages } from '../../i18n/app-copy.js';
import { histogramBreaks } from '../chart-layout.js';
import { asColumn, groupLevels } from '../chart-values.js';

export async function data({ data, xVariable, yVariable, groupVariable, options, t, resultLocale, mirrored }) {
  let layers;
  let yLabel = yVariable?.label || yVariable?.name || '';
  let needsNumericX;
  let xScaleValues;
  let yScaleValues;
  let groupField;
  let targetRows;
  const targetColumns = {};
  let firstEdge;
  let xLabel = xVariable?.label || xVariable?.name || '';
  if (!xVariable || !['number', 'integer'].includes(xVariable.type)) throw new Error(t('chartNeedsNumericX'));
  needsNumericX = true;
  const isNumber = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
  const rows = data.filter((row) => isNumber(row[xVariable.name]));
  const values = rows.map((row) => Number(row[xVariable.name]));
  if (!values.length) throw new Error(t('noNumeric'));
  xScaleValues = values;
  const rStatsPlotModule = await loadRStatsPlot();
  // rStats.js counts the cells (histPlotData). Groups use the cells of the whole column, so their bars line up.
  const settings = options;
  const overall = rStatsPlotModule.histPlotData(values, { breaks: histogramBreaks(values, settings) });
  const edges = [overall.layers.bars[0].x0, ...overall.layers.bars.map((bar) => bar.x1)];
  const groupName = groupVariable?.name;
  const levels = groupName ? groupLevels(groupVariable, rows) : [];
  const sets = levels.length
    ? levels.map((group) => ({ group, values: rows.filter((row) => String(row[groupName]) === group).map((row) => Number(row[xVariable.name])) }))
    : [{ group: null, values }];
  const cumulative = settings.cumulative && settings.yValue !== 'density';
  const heightOf = (bar, n) => (settings.yValue === 'density' ? bar.density : settings.yValue === 'proportion' ? bar.count / n : bar.count);
  const bars = sets.flatMap(({ group, values: groupValues }) => {
    const cells = levels.length ? rStatsPlotModule.histPlotData(groupValues, { breaks: edges }).layers.bars : overall.layers.bars;
    let total = 0;
    return cells.map((bar) => {
      total += heightOf(bar, groupValues.length);
      return { ...bar, group, y: cumulative ? total : heightOf(bar, groupValues.length) };
    });
  });
  // Two groups in a figure of a result: back to back, the second below the axis, so that nothing lies over the other.
  const facing = Boolean(mirrored) && levels.length === 2 && settings.arrangement === 'overlay' && !settings.normalCurve && !settings.densityCurve;
  if (facing) for (const bar of bars) if (bar.group === levels[1]) bar.y = -bar.y;
  layers = { bars, groups: sets.map(({ group }) => group), ...(facing ? { facing } : {}) };
  // Curves on the scale of the bars: the normal curve from the mean and SD (rStats.js dnorm / pnorm) and the
  // kernel density (rStats.js densityPlotData), times n × the cell width for counts, the cell width for proportions.
  if (settings.normalCurve || (settings.densityCurve && !cumulative)) {
    const api = await loadRStats();
    const width = (edges[edges.length - 1] - edges[0]) / (edges.length - 1);
    const grid = Array.from({ length: 101 }, (_, index) => edges[0] + ((edges[edges.length - 1] - edges[0]) * index) / 100);
    const scale = (n) => (settings.yValue === 'count' ? n * width : settings.yValue === 'proportion' ? width : 1);
    if (settings.normalCurve) {
      layers.normal = sets.flatMap(({ group, values: groupValues }) => {
        const mean = api.core.mean(groupValues);
        const sd = api.core.sd(groupValues);
        if (!Number.isFinite(mean) || !(sd > 0)) return [];
        const n = groupValues.length;
        return grid.map((x) => ({ group, x, y: cumulative ? api.core.pnorm(x, { mean, sd }) * (settings.yValue === 'count' ? n : 1) : api.core.dnorm(x, { mean, sd }) * scale(n) }));
      });
    }
    if (settings.densityCurve && !cumulative) {
      layers.kernel = sets.filter(({ values: groupValues }) => groupValues.length >= 2).flatMap(({ group, values: groupValues }) => rStatsPlotModule.densityPlotData(groupValues).layers.curve
        .map((point) => ({ group, x: point.x, y: point.y * scale(groupValues.length) })));
    }
  }
  // Stacked bars reach the sum of their parts.
  const heights = settings.arrangement === 'stack' && levels.length ? overall.layers.bars.map(({ x0 }) => bars.filter((bar) => bar.x0 === x0).reduce((sum, { y }) => sum + y, 0)) : bars.map((bar) => bar.y);
  yScaleValues = heights.concat((layers.normal ?? []).map((point) => point.y), (layers.kernel ?? []).map((point) => point.y));
  const optionCopy = chartOptionMessages[resultLocale] || chartOptionMessages.en;
  yLabel = optionCopy['yValue.' + settings.yValue] + (cumulative ? ' (' + optionCopy.cumulative + ')' : '');
  groupField = levels.length ? groupName : undefined;
  targetRows = rows;
  targetColumns.x = asColumn(xVariable);
  if (groupField) targetColumns.group = asColumn(groupVariable);
  firstEdge = edges[0];
  return { layers, yLabel, needsNumericX, xScaleValues, yScaleValues, groupField, targetRows, targetColumns, firstEdge, xLabel };
}

export function draw({ Plot, layers, o, strokeWidth, opacity, ink, colourField }) {
  let marks = [];
  // Bars of groups: overlaid (from 0, see-through), stacked, or side by side within the cell.
  const groups = layers.groups ?? [null];
  const k = groups.length;
  const colour = colourField ? { fill: 'group' } : { fill: ink };
  const line = colourField ? { stroke: 'group' } : { stroke: ink };
  const at = (group) => Math.max(0, groups.indexOf(group));
  const y = layers.bars[0] && 'y' in layers.bars[0] ? 'y' : 'count';
  const bars = o.arrangement === 'stack' && k > 1
    ? Plot.rectY(layers.bars, { x1: 'x0', x2: 'x1', y, ...colour, fillOpacity: opacity, insetLeft: 0.5, insetRight: 0.5, tip: true })
    : o.arrangement === 'dodge' && k > 1
      ? Plot.rectY(layers.bars, { x1: (d) => d.x0 + ((d.x1 - d.x0) * at(d.group)) / k, x2: (d) => d.x0 + ((d.x1 - d.x0) * (at(d.group) + 1)) / k, y1: 0, y2: y, ...colour, fillOpacity: opacity, insetLeft: 0.5, insetRight: 0.5, tip: true })
      : Plot.rectY(layers.bars, { x1: 'x0', x2: 'x1', y1: 0, y2: y, ...colour, fillOpacity: (k > 1 && !layers.facing ? 0.45 : 1) * opacity, insetLeft: 0.5, insetRight: 0.5, tip: true });
  marks = [
    bars,
    ...(layers.normal?.length ? [Plot.line(layers.normal, { x: 'x', y: 'y', z: 'group', ...(colourField ? line : { stroke: 'currentColor' }), strokeWidth, strokeDasharray: '5,4' })] : []),
    ...(layers.kernel?.length ? [Plot.line(layers.kernel, { x: 'x', y: 'y', z: 'group', ...line, strokeWidth })] : []),
    ...(o.histogramLabels && k === 1 ? [Plot.text(layers.bars.filter((d) => d.count), { className: 'figure-value', x: (d) => (d.x0 + d.x1) / 2, y, text: (d) => (o.yValue === 'count' ? String(d[y]) : Number(d[y]).toPrecision(2)), dy: -8, fill: 'currentColor' })] : []),
    Plot.ruleY([0]),
  ];
  return { marks, ...(layers.facing ? { yAxis: { tickFormat: (value) => String(Math.abs(value)) } } : {}) };
}

export function table({ groupField, layers, xLabel, yLabel }, groupLabel) {
  return { columns: [...(groupField ? [{ key: 'group', label: groupLabel }] : []), { key: 'x0', label: xLabel + ' >' }, { key: 'x1', label: xLabel + ' ≤' }, { key: 'y', label: yLabel }], rows: layers.facing ? layers.bars.map((bar) => ({ ...bar, y: Math.abs(bar.y) })) : layers.bars };
}
