// The chart builder (Studio's build-your-own chart tool): turns the already-computed rStats.js
// plot data (histPlotData, densityPlotData, ecdfPlotData, qqPlotData, rocPlotData, acfPlotData,
// boxplotData, predictionBandData) or the raw worksheet rows into Plot options. Colours come from
// PlotChart; this file does not compute any statistics itself. The settings (charts/chart-options.js, in
// `data.options`) choose colours, sizes, axes and labels.
import { namesWidth } from './chart-names.js';
import { axisDomain, defaultChartOptions } from './chart-options.js';
import { paletteColors } from './palettes.js';
import { isWithin, rangedPlot } from './axis-range.js';
import { bracketMarks } from './brackets.js';
import { CHART_TYPES } from './types/index.js';
import { orientedPlot, swapAxes, swapAxisSettings } from './chart-orientation.js';

/** The chart types that can be drawn horizontally (settings "orientation"). */
export const HORIZONTAL_KINDS = ['bar', 'box', 'summary'];

/**
 * data: {
 *   kind: 'histogram'|'density'|'ecdf'|'qq'|'roc'|'acf'|'pacf'|'ccf'|'bar'|'box'|'scatter'|'line',
 *   xLabel, yLabel, needsNumericX, xScaleType, yScaleType,
 *   xField, yField, groupField, // raw dataset column names, for bar/scatter/line
 *   layers: { ...kind-specific arrays, see each branch below },
 *   options: the chart settings (charts/chart-options.js),
 *   panelGroups: the groups of all panels, for a chart that is one of them: a group has the same colour in each,
 * }
 */
export function chartBuilderSpec(FullPlot, context, data) {
  const { kind, xLabel, yLabel, needsNumericX, xField, layers } = data;
  const settings = { ...defaultChartOptions(), ...(data.options || {}) };
  // A horizontal chart (charts/chart-orientation.js) is built upright with its x and y settings swapped, its marks
  // turned by P, and its axes swapped at the end.
  const horizontal = settings.orientation === 'horizontal' && HORIZONTAL_KINDS.includes(kind);
  const o = horizontal ? swapAxisSettings(settings) : settings;
  const [xScaleType, yScaleType] = horizontal ? [data.yScaleType, data.xScaleType] : [data.xScaleType, data.yScaleType];
  // Points outside the ranges set for the axes are left out and counted (`outside` of the result).
  const xDomain = needsNumericX ? axisDomain(o.xMin, o.xMax) : undefined;
  const yDomain = axisDomain(o.yMin, o.yMax);
  const { Plot, outside } = rangedPlot(FullPlot, horizontal ? { x: yDomain } : { x: xDomain, y: yDomain }, kind === 'line' && !o.linePoints ? layers.valid : null);
  const within = { x: (value) => isWithin(value, xDomain), y: (value) => isWithin(value, yDomain) };
  const P = orientedPlot(Plot, horizontal);
  // Groups always split lines and fits; they are coloured only with "By group".
  const groupField = data.groupField;
  const colourField = groupField && o.colorMode === 'group' ? groupField : null;
  const r = o.pointSize;
  const strokeWidth = o.lineWidth;
  const opacity = o.opacity;
  // The palette (settings "palette", in the user's order): groups take its colours in order; one colour is its first.
  const palette = paletteColors(o.palette, { series: context.colors?.series, base: o.gradientBase || context.colors?.categorical, background: context.colors?.background, order: o.paletteOrder });
  const ink = palette[0] || 'currentColor';
  // The colour of a group, for a text on it.
  const groupColour = (group) => { const range = groupRange(); return colourField ? range[Math.max(0, inPanels(layers.groups ?? []).indexOf(group)) % range.length] : ink; };
  // These groups among those of all panels, or as they are (names that are no groups, such as the classes of a waterfall).
  function inPanels(groups) {
    const all = data.panelGroups?.map(String) ?? [];
    if (!groups.length || !groups.every((group) => all.includes(String(group)))) return groups;
    return typeof groups[0] === 'string' ? all : data.panelGroups;
  }
  const { marks, xAxis = {}, yAxis = {}, extra = {} } = CHART_TYPES[kind].draw({ Plot, P, within, context, data, kind, layers, o, r, strokeWidth, opacity, ink, colourField, groupField, horizontal, xLabel, groupColour });
  if (data.pairs?.length) marks.push(...bracketMarks(P, { pairs: data.pairs, categories: layers.categories ?? [], extent: data.yExtent, mode: settings.significance, locale: data.locale }));
  // A gradient spreads its steps over the groups (end to end), so few groups still differ clearly.
  function groupRange() {
    if (o.palette !== 'gradient') return palette;
    const values = (layers.groups && inPanels(layers.groups)) ?? layers.boxes?.map((d) => d.group) ?? layers.valid?.map((row) => row[groupField]) ?? [];
    const count = new Set(values.filter((value) => value !== null && value !== undefined && value !== '')).size;
    if (count < 2 || count >= palette.length) return palette;
    return Array.from({ length: count }, (_, index) => palette[Math.round((index * (palette.length - 1)) / (count - 1))]);
  }
  // Reference lines, in the screen's directions (settings, not swapped for a horizontal chart): across at "refY",
  // up at "refX", dashed, with their labels at the right end and the top; only on a numeric axis (not across bar or
  // box categories). A value a log scale cannot show, or outside the axis's range, is skipped.
  const shows = (value, scale, domain) => Number.isFinite(value) && !(scale === 'log' && value <= 0) && isWithin(value, domain);
  // The labels have a halo of the background, so they read over points and bars.
  const halo = { fill: 'currentColor', stroke: context.colors?.background || 'white', strokeWidth: 3, paintOrder: 'stroke' };
  const [screenXScale, screenYScale] = horizontal ? [yScaleType, xScaleType] : [xScaleType, yScaleType];
  const references = [
    ...(!horizontal && shows(settings.refY, screenYScale, yDomain) ? [
      Plot.ruleY([settings.refY], { stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.8, strokeWidth: 1.2 }),
      ...(settings.refYLabel ? [Plot.text([settings.refY], { y: (d) => d, text: () => settings.refYLabel, frameAnchor: 'right', textAnchor: 'end', dx: -4, dy: -7, ...halo })] : []),
    ] : []),
    ...((horizontal || needsNumericX) && shows(settings.refX, screenXScale, horizontal ? yDomain : xDomain) ? [
      Plot.ruleX([settings.refX], { stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.8, strokeWidth: 1.2 }),
      ...(settings.refXLabel ? [Plot.text([settings.refX], { x: (d) => d, text: () => settings.refXLabel, frameAnchor: 'top', textAnchor: 'start', dx: 5, dy: 8, ...halo })] : []),
    ] : []),
  ];
  const spec = {
    outside: outside.size,
    marginLeft: 58,
    marginBottom: 52,
    grid: o.grid,
    ...(o.title ? { title: o.title } : {}),
    style: { fontSize: o.fontSize + 'px' },
    ...extra,
    ...(colourField && !data.colorValueField ? { color: { type: 'categorical', legend: o.legend, ...(extra.color || {}), ...(o.palette !== 'theme' || o.paletteOrder ? { range: groupRange() } : {}) } } : {}),
    x: { label: o.xLabel || xLabel || null, ...(needsNumericX ? { nice: !xDomain, type: xScaleType } : {}), labelOffset: 44, ...(xDomain ? { domain: xDomain, clamp: true } : {}), ...xAxis },
    y: { label: o.yLabel || yLabel || null, nice: !yDomain, type: yScaleType, ...(yDomain ? { domain: yDomain, clamp: true } : {}), ...yAxis },
    marks,
  };
  for (const scale of ['color', 'symbol']) {
    const domain = data.colorValueField && scale === 'color' ? null : spec[scale]?.domain;
    if (domain) spec[scale] = { ...spec[scale], domain: inPanels(domain) };
  }
  // The legend below or on the right (PlotChart moves it); on the right, one item per row (a ramp narrower).
  if ((spec.color?.legend || spec.symbol?.legend) && o.legendPosition !== 'top') {
    spec.legendPosition = o.legendPosition;
    if (o.legendPosition === 'right' && spec.color) spec.color = { ...spec.color, ...(spec.color.type === 'linear' ? { width: 140 } : { columns: 1 }) };
    if (o.legendPosition === 'right' && spec.symbol) spec.symbol = { ...spec.symbol, columns: 1 };
  }
  if (!horizontal) return { ...spec, marks: [...spec.marks, ...references] };
  // The category names now sit on the left: room for the longest (within limits); a bar chart's categories of groups
  // side by side are the fy axis, put on the left too.
  const names = (layers.order ?? layers.categories ?? layers.groups ?? []).map((name) => String(name ?? ''));
  const turned = swapAxes(spec);
  if (turned.fy) turned.fy = { ...turned.fy, axis: 'left' };
  const marginLeft = Math.round(Math.max(58, 34 + namesWidth(names, o.fontSize, 186)));
  // The name of the axis outside the names of the groups.
  if (turned.y) turned.y = { ...turned.y, labelOffset: marginLeft - 14 };
  return { ...turned, marks: [...turned.marks, ...references], marginLeft };
}
