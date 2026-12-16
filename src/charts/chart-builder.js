// The chart builder (Studio's build-your-own chart tool): turns the already-computed rStats.js
// plot data (histPlotData, densityPlotData, ecdfPlotData, qqPlotData, rocPlotData, acfPlotData,
// boxplotData, predictionBandData) or the raw worksheet rows into Plot options. Colours come from
// PlotChart; this file does not compute any statistics itself.

/**
 * data: {
 *   kind: 'histogram'|'density'|'ecdf'|'qq'|'roc'|'acf'|'pacf'|'ccf'|'bar'|'box'|'scatter'|'line',
 *   xLabel, yLabel, needsNumericX, xScaleType, yScaleType,
 *   xField, yField, groupField, // raw dataset column names, for bar/scatter/line
 *   layers: { ...kind-specific arrays, see each branch below },
 * }
 */
export function chartBuilderSpec(Plot, context, data) {
  const { kind, xLabel, yLabel, needsNumericX, xScaleType, yScaleType, xField, groupField, layers } = data;
  let marks = [];
  if (kind === 'histogram') {
    marks = [Plot.rectY(layers.bars, { x1: 'x0', x2: 'x1', y: 'count' }), Plot.ruleY([0])];
  } else if (kind === 'density') {
    marks = [
      Plot.areaY(layers.curve, { x: 'x', y: 'y', fill: 'currentColor', fillOpacity: 0.12 }),
      Plot.line(layers.curve, { x: 'x', y: 'y', tip: true }),
      ...(layers.reference ? [Plot.line(layers.reference, { x: 'x', y: 'y', stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.7 })] : []),
    ];
  } else if (kind === 'ecdf') {
    marks = [Plot.line(layers.steps, { x: 'x', y: 'y', curve: 'step-after', tip: true })];
  } else if (kind === 'qq') {
    marks = [Plot.dot(layers.points, { x: 'x', y: 'y', tip: true }), Plot.line(layers.line, { x: 'x', y: 'y', stroke: 'currentColor' })];
  } else if (kind === 'roc') {
    marks = [
      Plot.line(layers.diagonal, { x: 'x', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45, strokeDasharray: '4,4' }),
      Plot.line(layers.curve, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth: 2, tip: true }),
      Plot.dot(layers.best, { x: 'x', y: 'y', fill: 'currentColor', r: 4 }),
    ];
  } else if (['acf', 'pacf', 'ccf'].includes(kind)) {
    marks = [
      Plot.areaY(layers.band, { x: 'lag', y1: 'lower', y2: 'upper', fill: 'currentColor', fillOpacity: 0.12 }),
      Plot.ruleX(layers.bars, { x: 'lag', y1: 0, y2: 'acf', stroke: 'currentColor', tip: true }),
      Plot.ruleY([0]),
    ];
  } else if (kind === 'bar') {
    marks = [Plot.barY(layers.rows, Plot.groupX({ y: 'count' }, { x: xField, sort: { x: '-y' } }))];
  } else if (kind === 'box') {
    marks = [
      Plot.ruleX(layers.boxes, { x: 'group', y1: 'lower', y2: 'upper', stroke: 'currentColor' }),
      Plot.rectY(layers.boxes, { x: 'group', y1: 'q1', y2: 'q3', fill: 'currentColor', fillOpacity: 0.14, inset: 10 }),
      Plot.tickY(layers.boxes, { x: 'group', y: 'median', stroke: 'currentColor', strokeWidth: 2 }),
      Plot.dot(layers.outliers, { x: 'group', y: 'y', fill: 'currentColor' }),
    ];
  } else if (kind === 'scatter') {
    const points = Plot.dot(layers.valid, { x: data.xField, y: data.yField, tip: true, ...(groupField ? { fill: groupField } : {}) });
    marks = layers.bands?.length
      ? [
          Plot.areaY(layers.bands, { x: 'x', y1: 'confLower', y2: 'confUpper', ...(groupField ? { z: 'group', fill: 'group' } : { fill: 'currentColor' }), fillOpacity: 0.14 }),
          Plot.line(layers.bands, { x: 'x', y: 'fit', ...(groupField ? { z: 'group', stroke: 'group' } : { stroke: 'currentColor' }) }),
          points,
        ]
      : [points];
  } else if (kind === 'line') {
    marks = [
      Plot.line(layers.valid, { x: data.xField, y: data.yField, tip: true, ...(groupField ? { z: groupField, stroke: groupField } : {}) }),
      Plot.dot(layers.valid, { x: data.xField, y: data.yField, r: 2, ...(groupField ? { fill: groupField } : {}) }),
    ];
  }
  return {
    marginLeft: 58,
    marginBottom: 52,
    grid: true,
    x: { label: xLabel, ...(needsNumericX ? { nice: true, type: xScaleType } : {}) },
    y: { label: yLabel, nice: true, type: yScaleType },
    marks,
  };
}
