// The chart builder (Studio's build-your-own chart tool): turns the already-computed rStats.js
// plot data (histPlotData, densityPlotData, ecdfPlotData, qqPlotData, rocPlotData, acfPlotData,
// boxplotData, predictionBandData) or the raw worksheet rows into Plot options. Colours come from
// PlotChart; this file does not compute any statistics itself. The settings (charts/chart-options.js, in
// `data.options`) choose colours, sizes, axes and labels.
import { axisDomain, defaultChartOptions } from './chart-options.js';
import { paletteColors } from './palettes.js';
import { orientedPlot, swapAxes, swapAxisSettings } from './chart-orientation.js';

// Symbols drawn with a line only (no fill): their colour goes to the stroke.
const STROKE_SYMBOLS = ['times'];

/**
 * A dot mark's channels with the points' shape (settings "pointShape"), or one shape per group (a column given as
 * `byGroup`, Plot's symbol scale, filled shapes).
 */
function shaped(channels, shape, byGroup) {
  if (byGroup) return { ...channels, symbol: byGroup };
  if (!shape || shape === 'circle') return channels;
  if (!STROKE_SYMBOLS.includes(shape)) return { ...channels, symbol: shape };
  const { fill, fillOpacity, ...rest } = channels;
  return { ...rest, symbol: shape, fill: 'none', stroke: fill, strokeOpacity: fillOpacity, strokeWidth: 1.5 };
}

/** The chart types that can be drawn horizontally (settings "orientation"). */
export const HORIZONTAL_KINDS = ['bar', 'box', 'summary'];

/**
 * data: {
 *   kind: 'histogram'|'density'|'ecdf'|'qq'|'roc'|'acf'|'pacf'|'ccf'|'bar'|'box'|'scatter'|'line',
 *   xLabel, yLabel, needsNumericX, xScaleType, yScaleType,
 *   xField, yField, groupField, // raw dataset column names, for bar/scatter/line
 *   layers: { ...kind-specific arrays, see each branch below },
 *   options: the chart settings (charts/chart-options.js),
 * }
 */
export function chartBuilderSpec(Plot, context, data) {
  const { kind, xLabel, yLabel, needsNumericX, xField, layers } = data;
  const settings = { ...defaultChartOptions(), ...(data.options || {}) };
  // A horizontal chart (charts/chart-orientation.js) is built upright with its x and y settings swapped, its marks
  // turned by P, and its axes swapped at the end.
  const horizontal = settings.orientation === 'horizontal' && HORIZONTAL_KINDS.includes(kind);
  const o = horizontal ? swapAxisSettings(settings) : settings;
  const [xScaleType, yScaleType] = horizontal ? [data.yScaleType, data.xScaleType] : [data.xScaleType, data.yScaleType];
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
  let marks = [];
  let xAxis = {};
  const extra = {};
  if (kind === 'histogram') {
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
        : Plot.rectY(layers.bars, { x1: 'x0', x2: 'x1', y1: 0, y2: y, ...colour, fillOpacity: (k > 1 ? 0.45 : 1) * opacity, insetLeft: 0.5, insetRight: 0.5, tip: true });
    marks = [
      bars,
      ...(layers.normal?.length ? [Plot.line(layers.normal, { x: 'x', y: 'y', z: 'group', ...line, strokeWidth, strokeDasharray: '5,4' })] : []),
      ...(layers.kernel?.length ? [Plot.line(layers.kernel, { x: 'x', y: 'y', z: 'group', ...line, strokeWidth })] : []),
      Plot.ruleY([0]),
    ];
  } else if (['density', 'ecdf', 'qq'].includes(kind) && groupField) {
    // Groups (each point has its group): one curve, staircase or set of points (with its line) per group.
    const z = { z: 'group' };
    const stroke = colourField ? { stroke: 'group' } : { stroke: ink };
    const fill = colourField ? { fill: 'group' } : { fill: ink };
    if (kind === 'density') {
      marks = [
        Plot.areaY(layers.curve, { x: 'x', y: 'y', ...z, ...fill, fillOpacity: 0.08 * opacity }),
        Plot.line(layers.curve, { x: 'x', y: 'y', ...z, tip: true, ...stroke, strokeWidth, strokeOpacity: opacity }),
        ...(layers.reference ? [Plot.line(layers.reference, { x: 'x', y: 'y', ...z, ...(colourField ? stroke : { stroke: 'currentColor' }), strokeDasharray: '5,4', strokeOpacity: 0.7 * opacity, strokeWidth })] : []),
      ];
    } else if (kind === 'ecdf') {
      marks = [Plot.line(layers.steps, { x: 'x', y: 'y', ...z, curve: 'step-after', tip: true, ...stroke, strokeWidth, strokeOpacity: opacity })];
    } else {
      marks = [Plot.dot(layers.points, shaped({ x: 'x', y: 'y', tip: true, r, ...fill, fillOpacity: opacity, strokeOpacity: opacity }, o.pointShape)), Plot.line(layers.line, { x: 'x', y: 'y', ...z, ...(colourField ? stroke : { stroke: 'currentColor' }), strokeWidth })];
    }
    if (colourField) extra.color = { domain: layers.groups, legend: o.legend };
  } else if (kind === 'density') {
    marks = [
      Plot.areaY(layers.curve, { x: 'x', y: 'y', fill: ink, fillOpacity: 0.12 * opacity }),
      Plot.line(layers.curve, { x: 'x', y: 'y', tip: true, stroke: ink, strokeWidth, strokeOpacity: opacity }),
      ...(layers.reference ? [Plot.line(layers.reference, { x: 'x', y: 'y', stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.7 * opacity, strokeWidth })] : []),
    ];
  } else if (kind === 'ecdf') {
    marks = [Plot.line(layers.steps, { x: 'x', y: 'y', curve: 'step-after', tip: true, stroke: ink, strokeWidth, strokeOpacity: opacity })];
  } else if (kind === 'qq') {
    marks = [Plot.dot(layers.points, shaped({ x: 'x', y: 'y', tip: true, r, fill: ink, fillOpacity: opacity, strokeOpacity: opacity }, o.pointShape)), Plot.line(layers.line, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth })];
  } else if (kind === 'roc') {
    marks = [
      Plot.line(layers.diagonal, { x: 'x', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45, strokeDasharray: '4,4' }),
      Plot.line(layers.curve, { x: 'x', y: 'y', stroke: ink, strokeWidth, strokeOpacity: opacity, tip: true }),
      Plot.dot(layers.best, { x: 'x', y: 'y', fill: ink, r: r + 1 }),
    ];
  } else if (['acf', 'pacf', 'ccf'].includes(kind)) {
    marks = [
      Plot.areaY(layers.band, { x: 'lag', y1: 'lower', y2: 'upper', fill: ink, fillOpacity: 0.12 }),
      Plot.ruleX(layers.bars, { x: 'lag', y1: 0, y2: 'acf', stroke: ink, strokeWidth, strokeOpacity: opacity, tip: true }),
      Plot.ruleY([0]),
    ];
  } else if (kind === 'bar') {
    // Groups: side by side (a band of bars per category), stacked, or stacked to 100 %.
    const grouped = layers.groups?.length > 1 || (layers.groups?.[0] ?? null) !== null;
    const colour = colourField ? { fill: 'group' } : { fill: ink };
    const label = (d) => (Number.isInteger(d.y) ? String(d.y) : Number(d.y).toPrecision(3));
    const side = grouped && o.barArrangement === 'dodge';
    const position = side ? { fx: 'x', x: 'group' } : { x: 'x' };
    marks = [
      P.barY(layers.bars, { ...position, y: 'y', ...colour, fillOpacity: opacity, ...(grouped && !side ? {} : { y1: 0, y2: 'y' }), tip: true }),
      ...(layers.bars.some((d) => Number.isFinite(d.lower)) ? [P.ruleX(layers.bars.filter((d) => Number.isFinite(d.lower)), { ...position, y1: 'lower', y2: 'upper', stroke: 'currentColor', strokeWidth })] : []),
      ...(o.barLabels && (!grouped || side) ? [P.text(layers.bars, { ...position, y: (d) => (Number.isFinite(d.upper) ? Math.max(d.y, d.upper) : d.y), text: label, dy: -8, fill: 'currentColor' })] : []),
      P.ruleY([0]),
    ];
    if (side) {
      extra.fx = { domain: layers.order, label: xLabel };
      xAxis = { axis: null, domain: layers.groups };
      if (colourField) extra.color = { domain: layers.groups, legend: o.legend };
    } else {
      xAxis = { domain: layers.order, type: 'band' };
      if (colourField && grouped) extra.color = { domain: layers.groups, legend: o.legend };
    }
  } else if (kind === 'summary') {
    // Categories at 0, 1, 2, …; groups side by side around them (the dodge); a line joins a group's centres.
    const categories = layers.categories;
    const groups = layers.groups ?? [null];
    const k = groups.length;
    const step = k > 1 ? o.dodge : 0;
    const at = (d) => categories.indexOf(d.x) + (k > 1 ? (groups.indexOf(d.group) - (k - 1) / 2) * step : 0);
    const colour = colourField ? { fill: 'group' } : { fill: ink };
    const line = colourField ? { stroke: 'group' } : { stroke: ink };
    const half = Math.max(0.06, Math.min(0.3, (k > 1 ? step : 0.5) * 0.4));
    const withInterval = layers.cells.filter((d) => Number.isFinite(d.lower));
    marks = [
      ...(o.summaryElement === 'bar' ? [P.rectY(layers.cells, { x1: (d) => at(d) - half, x2: (d) => at(d) + half, y1: 0, y2: 'y', ...colour, fillOpacity: 0.85 * opacity, tip: true }), P.ruleY([0])] : []),
      ...(o.summaryPoints && layers.points?.length ? [P.dot(layers.points, shaped({ x: (d) => at(d) + d.offset * (k > 1 ? step / 0.4 : 1), y: 'y', r: Math.max(1.5, r - 1), ...colour, fillOpacity: 0.35 * opacity }, o.pointShape))] : []),
      ...(o.summaryElement === 'line' ? [P.line(layers.cells, { x: at, y: 'y', z: 'group', ...line, strokeWidth, strokeOpacity: opacity })] : []),
      ...(withInterval.length ? [
        P.ruleX(withInterval, { x: at, y1: 'lower', y2: 'upper', ...(o.summaryElement === 'bar' ? { stroke: 'currentColor' } : line), strokeWidth }),
        P.ruleY(withInterval, { y: 'lower', x1: (d) => at(d) - 0.05, x2: (d) => at(d) + 0.05, ...(o.summaryElement === 'bar' ? { stroke: 'currentColor' } : line), strokeWidth }),
        P.ruleY(withInterval, { y: 'upper', x1: (d) => at(d) - 0.05, x2: (d) => at(d) + 0.05, ...(o.summaryElement === 'bar' ? { stroke: 'currentColor' } : line), strokeWidth }),
      ] : []),
      ...(o.summaryElement === 'bar' ? [] : [P.dot(layers.cells, shaped({ x: at, y: 'y', r: r + 1, ...colour, fillOpacity: opacity, tip: true }, o.pointShape))]),
    ];
    xAxis = { domain: [-0.6, categories.length - 0.4], ticks: categories.map((_, index) => index), tickFormat: (index) => categories[index] ?? '', ...(horizontal ? { reverse: true, labelArrow: 'none' } : {}) };
    if (colourField && groups[0] !== null) extra.color = { domain: groups, legend: o.legend };
  } else if (kind === 'box') {
    // Categories sit at 0, 1, 2, … on the x axis (the X column's, or the groups' without one); with both, the groups
    // side by side within each category. Points (and violins) are spread across their box, scaled with its width.
    const categories = layers.categories ?? layers.groups ?? [...new Set(layers.boxes.map((box) => box.group))];
    const groups = layers.dodged ? layers.groups : [null];
    const k = groups.length;
    const slot = 0.8 / k;
    const half = k > 1 ? slot * 0.38 : 0.3;
    const spread = half / 0.3;
    const at = (d) => categories.indexOf(d.x ?? d.group) + (k > 1 ? (groups.indexOf(d.group) - (k - 1) / 2) * slot : 0);
    const colour = colourField ? { fill: 'group' } : { fill: ink };
    const outline = colourField ? { stroke: 'group' } : { stroke: ink };
    const boxes = layers.boxes.map((box) => ({ ...box, xi: at(box) }));
    marks = [
      ...(layers.violin ? [P.areaX(layers.violin, { y: 'y', x1: (d) => at(d) - d.half * spread, x2: (d) => at(d) + d.half * spread, z: (d) => JSON.stringify([d.x, d.group]), ...colour, fillOpacity: 0.18 * opacity, curve: 'basis' })] : []),
      P.ruleX(boxes, { x: 'xi', y1: 'lower', y2: 'upper', ...outline, strokeWidth }),
      P.rect(boxes, { x1: (d) => d.xi - half, x2: (d) => d.xi + half, y1: 'q1', y2: 'q3', ...colour, fillOpacity: 0.16 * opacity, ...outline, strokeWidth, tip: true }),
      ...(o.notch ? [P.rect(boxes.filter((d) => Number.isFinite(d.notchLower) && Number.isFinite(d.notchUpper)), { x1: (d) => d.xi - half * 0.55, x2: (d) => d.xi + half * 0.55, y1: 'notchLower', y2: 'notchUpper', fill: 'currentColor', fillOpacity: 0.22 * opacity })] : []),
      P.ruleY(boxes, { y: 'median', x1: (d) => d.xi - half, x2: (d) => d.xi + half, stroke: 'currentColor', strokeWidth: strokeWidth + 1 }),
      ...(o.boxPoints === 'all' && layers.points ? [P.dot(layers.points, shaped({ x: (d) => at(d) + d.offset * spread, y: 'y', r, ...colour, fillOpacity: 0.55 * opacity }, o.pointShape))] : []),
      ...(o.boxPoints === 'outliers' ? [P.dot(layers.outliers, shaped({ x: at, y: 'y', r, ...colour, fillOpacity: opacity }, o.pointShape))] : []),
      ...(layers.means && o.boxMean !== 'none' ? [P.dot(layers.means, { x: at, y: 'mean', symbol: 'diamond', r: r + 2, fill: context.colors?.background || 'white', stroke: 'currentColor', strokeWidth: 1.5, tip: true })] : []),
      ...(layers.means && o.boxMean === 'meanSd' ? [P.ruleX(layers.means.filter((d) => Number.isFinite(d.sd)), { x: (d) => at(d) + half + 0.08 * spread, y1: (d) => d.mean - d.sd, y2: (d) => d.mean + d.sd, stroke: 'currentColor', strokeWidth })] : []),
    ];
    xAxis = { domain: [-0.6, categories.length - 0.4], ticks: categories.map((_, index) => index), tickFormat: (index) => categories[index] ?? '', ...(horizontal ? { reverse: true, labelArrow: 'none' } : {}) };
    if (colourField && layers.groups) extra.color = { domain: layers.groups, legend: o.legend };
  } else if (kind === 'scatter') {
    // A numeric column can set the points' size (area) and colour (from the theme's light to its categorical colour);
    // the colour column takes over from the groups' colours.
    const valueColour = data.colorValueField;
    const fill = valueColour ? { fill: valueColour } : colourField ? { fill: colourField } : { fill: ink };
    const shapeColumn = o.shapeByGroup && groupField ? groupField : null;
    const points = Plot.dot(layers.valid, shaped({ x: data.xField, y: data.yField, tip: true, r: data.sizeField || r, fillOpacity: opacity, ...fill }, o.pointShape, shapeColumn));
    const byGroup = (rows) => rows?.some((row) => 'group' in row);
    const groupStyle = (rows, channel) => (byGroup(rows) ? { z: 'group', ...(colourField && !valueColour ? { [channel]: 'group' } : { [channel]: ink }) } : { [channel]: ink });
    marks = [
      ...(layers.bands?.length && o.band ? [Plot.areaY(layers.bands, { x: 'x', y1: 'confLower', y2: 'confUpper', ...groupStyle(layers.bands, 'fill'), fillOpacity: 0.14 * opacity })] : []),
      ...(layers.bands?.length ? [Plot.line(layers.bands, { x: 'x', y: 'fit', strokeWidth, ...groupStyle(layers.bands, 'stroke') })] : []),
      ...(layers.smooth?.length ? [Plot.line(layers.smooth, { x: 'x', y: 'y', strokeWidth, strokeDasharray: '6,3', ...groupStyle(layers.smooth, 'stroke') })] : []),
      points,
    ];
    if (data.sizeField) extra.r = { range: [2, r * 3] };
    if (colourField && !valueColour && layers.groups) extra.color = { domain: layers.groups, legend: o.legend };
    if (shapeColumn) extra.symbol = { legend: o.legend, ...(layers.groups ? { domain: layers.groups } : {}) };
    if (valueColour) extra.color = { type: 'linear', range: [context.colors?.orderedLow || '#bae2ff', context.colors?.categorical || '#1d4ed8'], legend: o.legend, label: data.colorLabel };
  } else if (kind === 'line') {
    marks = [
      Plot.line(layers.valid, { x: data.xField, y: data.yField, tip: true, strokeWidth, strokeOpacity: opacity, ...(groupField ? { z: groupField } : {}), ...(colourField ? { stroke: colourField } : { stroke: ink }) }),
      Plot.dot(layers.valid, shaped({ x: data.xField, y: data.yField, r, fillOpacity: opacity, ...(colourField ? { fill: colourField } : { fill: ink }) }, o.pointShape, o.shapeByGroup && groupField ? groupField : null)),
    ];
    if (colourField && layers.groups) extra.color = { domain: layers.groups, legend: o.legend };
    if (o.shapeByGroup && groupField) extra.symbol = { legend: o.legend, ...(layers.groups ? { domain: layers.groups } : {}) };
  }
  // A gradient spreads its steps over the groups (end to end), so few groups still differ clearly.
  function groupRange() {
    if (o.palette !== 'gradient') return palette;
    const values = layers.groups ?? layers.boxes?.map((d) => d.group) ?? layers.valid?.map((row) => row[groupField]) ?? [];
    const count = new Set(values.filter((value) => value !== null && value !== undefined && value !== '')).size;
    if (count < 2 || count >= palette.length) return palette;
    return Array.from({ length: count }, (_, index) => palette[Math.round((index * (palette.length - 1)) / (count - 1))]);
  }
  const xDomain = needsNumericX ? axisDomain(o.xMin, o.xMax) : undefined;
  const yDomain = axisDomain(o.yMin, o.yMax);
  // Reference lines, in the screen's directions (settings, not swapped for a horizontal chart): across at "refY",
  // up at "refX", dashed, with their labels at the right end and the top; only on a numeric axis (not across bar or
  // box categories). A value a log scale cannot show is skipped.
  const shows = (value, scale) => Number.isFinite(value) && !(scale === 'log' && value <= 0);
  // The labels have a halo of the background, so they read over points and bars.
  const halo = { fill: 'currentColor', stroke: context.colors?.background || 'white', strokeWidth: 3, paintOrder: 'stroke' };
  const [screenXScale, screenYScale] = horizontal ? [yScaleType, xScaleType] : [xScaleType, yScaleType];
  const references = [
    ...(!horizontal && shows(settings.refY, screenYScale) ? [
      Plot.ruleY([settings.refY], { stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.8, strokeWidth: 1.2 }),
      ...(settings.refYLabel ? [Plot.text([settings.refY], { y: (d) => d, text: () => settings.refYLabel, frameAnchor: 'right', textAnchor: 'end', dx: -4, dy: -7, ...halo })] : []),
    ] : []),
    ...((horizontal || needsNumericX) && shows(settings.refX, screenXScale) ? [
      Plot.ruleX([settings.refX], { stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.8, strokeWidth: 1.2 }),
      ...(settings.refXLabel ? [Plot.text([settings.refX], { x: (d) => d, text: () => settings.refXLabel, frameAnchor: 'top', textAnchor: 'start', dx: 5, dy: 8, ...halo })] : []),
    ] : []),
  ];
  const spec = {
    marginLeft: 58,
    marginBottom: 52,
    grid: o.grid,
    ...(o.title ? { title: o.title } : {}),
    style: { fontSize: o.fontSize + 'px' },
    ...extra,
    ...(colourField && !data.colorValueField ? { color: { legend: o.legend, ...(extra.color || {}), ...(o.palette !== 'theme' || o.paletteOrder ? { range: groupRange() } : {}) } } : {}),
    x: { label: o.xLabel || xLabel, ...(needsNumericX ? { nice: !xDomain, type: xScaleType } : {}), ...(xDomain ? { domain: xDomain, clamp: true } : {}), ...xAxis },
    y: { label: o.yLabel || yLabel, nice: !yDomain, type: yScaleType, ...(yDomain ? { domain: yDomain, clamp: true } : {}) },
    marks,
  };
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
  const longest = Math.max(0, ...names.map((name) => name.length));
  const turned = swapAxes(spec);
  if (turned.fy) turned.fy = { ...turned.fy, axis: 'left' };
  return { ...turned, marks: [...turned.marks, ...references], marginLeft: Math.round(Math.min(220, Math.max(58, 20 + longest * 0.6 * o.fontSize))) };
}
