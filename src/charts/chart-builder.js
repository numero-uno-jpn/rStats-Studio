// The chart builder (Studio's build-your-own chart tool): turns the already-computed rStats.js
// plot data (histPlotData, densityPlotData, ecdfPlotData, qqPlotData, rocPlotData, acfPlotData,
// boxplotData, predictionBandData) or the raw worksheet rows into Plot options. Colours come from
// PlotChart; this file does not compute any statistics itself. The settings (charts/chart-options.js, in
// `data.options`) choose colours, sizes, axes and labels.
import { axisDomain, defaultChartOptions } from './chart-options.js';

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
  const { kind, xLabel, yLabel, needsNumericX, xScaleType, yScaleType, xField, layers } = data;
  const o = { ...defaultChartOptions(), ...(data.options || {}) };
  // Groups always split lines and fits; they are coloured only with "By group".
  const groupField = data.groupField;
  const colourField = groupField && o.colorMode === 'group' ? groupField : null;
  const r = o.pointSize;
  const strokeWidth = o.lineWidth;
  const opacity = o.opacity;
  let marks = [];
  if (kind === 'histogram') {
    marks = [Plot.rectY(layers.bars, { x1: 'x0', x2: 'x1', y: 'count', fillOpacity: opacity }), Plot.ruleY([0])];
  } else if (kind === 'density') {
    marks = [
      Plot.areaY(layers.curve, { x: 'x', y: 'y', fill: 'currentColor', fillOpacity: 0.12 * opacity }),
      Plot.line(layers.curve, { x: 'x', y: 'y', tip: true, strokeWidth, strokeOpacity: opacity }),
      ...(layers.reference ? [Plot.line(layers.reference, { x: 'x', y: 'y', stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.7 * opacity, strokeWidth })] : []),
    ];
  } else if (kind === 'ecdf') {
    marks = [Plot.line(layers.steps, { x: 'x', y: 'y', curve: 'step-after', tip: true, strokeWidth, strokeOpacity: opacity })];
  } else if (kind === 'qq') {
    marks = [Plot.dot(layers.points, { x: 'x', y: 'y', tip: true, r, fillOpacity: opacity, strokeOpacity: opacity }), Plot.line(layers.line, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth })];
  } else if (kind === 'roc') {
    marks = [
      Plot.line(layers.diagonal, { x: 'x', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45, strokeDasharray: '4,4' }),
      Plot.line(layers.curve, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth, strokeOpacity: opacity, tip: true }),
      Plot.dot(layers.best, { x: 'x', y: 'y', fill: 'currentColor', r: r + 1 }),
    ];
  } else if (['acf', 'pacf', 'ccf'].includes(kind)) {
    marks = [
      Plot.areaY(layers.band, { x: 'lag', y1: 'lower', y2: 'upper', fill: 'currentColor', fillOpacity: 0.12 }),
      Plot.ruleX(layers.bars, { x: 'lag', y1: 0, y2: 'acf', stroke: 'currentColor', strokeWidth, strokeOpacity: opacity, tip: true }),
      Plot.ruleY([0]),
    ];
  } else if (kind === 'bar') {
    marks = [Plot.barY(layers.rows, Plot.groupX({ y: 'count' }, { x: xField, sort: { x: '-y' }, fillOpacity: opacity }))];
  } else if (kind === 'box') {
    marks = [
      Plot.ruleX(layers.boxes, { x: 'group', y1: 'lower', y2: 'upper', stroke: 'currentColor' }),
      Plot.rectY(layers.boxes, { x: 'group', y1: 'q1', y2: 'q3', fill: 'currentColor', fillOpacity: 0.14 * opacity, inset: 10 }),
      Plot.tickY(layers.boxes, { x: 'group', y: 'median', stroke: 'currentColor', strokeWidth: 2 }),
      Plot.dot(layers.outliers, { x: 'group', y: 'y', fill: 'currentColor', r, fillOpacity: opacity }),
    ];
  } else if (kind === 'scatter') {
    const points = Plot.dot(layers.valid, { x: data.xField, y: data.yField, tip: true, r, fillOpacity: opacity, ...(colourField ? { fill: colourField } : {}) });
    marks = layers.bands?.length
      ? [
          Plot.areaY(layers.bands, { x: 'x', y1: 'confLower', y2: 'confUpper', ...(groupField ? { z: 'group' } : {}), ...(colourField ? { fill: 'group' } : { fill: 'currentColor' }), fillOpacity: 0.14 * opacity }),
          Plot.line(layers.bands, { x: 'x', y: 'fit', strokeWidth, ...(groupField ? { z: 'group' } : {}), ...(colourField ? { stroke: 'group' } : { stroke: 'currentColor' }) }),
          points,
        ]
      : [points];
  } else if (kind === 'line') {
    marks = [
      Plot.line(layers.valid, { x: data.xField, y: data.yField, tip: true, strokeWidth, strokeOpacity: opacity, ...(groupField ? { z: groupField } : {}), ...(colourField ? { stroke: colourField } : {}) }),
      Plot.dot(layers.valid, { x: data.xField, y: data.yField, r, fillOpacity: opacity, ...(colourField ? { fill: colourField } : {}) }),
    ];
  }
  const xDomain = needsNumericX ? axisDomain(o.xMin, o.xMax) : undefined;
  const yDomain = axisDomain(o.yMin, o.yMax);
  return {
    marginLeft: 58,
    marginBottom: 52,
    grid: o.grid,
    ...(o.title ? { title: o.title } : {}),
    style: { fontSize: o.fontSize + 'px' },
    ...(colourField ? { color: { legend: o.legend } } : {}),
    x: { label: o.xLabel || xLabel, ...(needsNumericX ? { nice: !xDomain, type: xScaleType } : {}), ...(xDomain ? { domain: xDomain, clamp: true } : {}) },
    y: { label: o.yLabel || yLabel, nice: !yDomain, type: yScaleType, ...(yDomain ? { domain: yDomain, clamp: true } : {}) },
    marks,
  };
}
