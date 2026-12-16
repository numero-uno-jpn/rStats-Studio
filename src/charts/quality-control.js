// Statistical process control charts (Shewhart, CUSUM, EWMA), from rStats.js /plot data
// (result.plotData.layers). Colours come from PlotChart.

/**
 * data: { chartType: 'shewhart'|'cusum'|'ewma', layers, labels: { x, y } }
 * shewhart layers: { limits: [{ x, ucl, center, lcl }], points: [{ x, y, status, phase, label }] }
 * cusum layers: { boundaries: [{ y }], sums: [{ x, y, side, violation }] }
 * ewma layers: { smooth: [{ x, ucl, lcl, y }], center: [{ y }], points: [{ x, y, phase }] }
 */
export function qualityControlSpec(Plot, context, { chartType, layers, labels }) {
  let marks;
  if (chartType === 'shewhart') {
    marks = [
      Plot.line(layers.limits, { x: 'x', y: 'ucl', stroke: 'currentColor', strokeDasharray: '4,4' }),
      Plot.line(layers.limits, { x: 'x', y: 'center', stroke: 'currentColor' }),
      Plot.line(layers.limits, { x: 'x', y: 'lcl', stroke: 'currentColor', strokeDasharray: '4,4' }),
      Plot.dot(layers.points, { x: 'x', y: 'y', fill: 'status', stroke: 'phase', r: 4, title: 'label', tip: true }),
    ];
  } else if (chartType === 'cusum') {
    marks = [
      Plot.ruleY(layers.boundaries, { y: 'y', stroke: 'currentColor', strokeDasharray: '4,4' }),
      Plot.line(layers.sums, { x: 'x', y: 'y', stroke: 'side', tip: true }),
      Plot.dot(layers.sums, { x: 'x', y: 'y', fill: 'violation', r: 3 }),
    ];
  } else {
    marks = [
      Plot.line(layers.smooth, { x: 'x', y: 'ucl', stroke: 'currentColor', strokeDasharray: '4,4' }),
      Plot.line(layers.smooth, { x: 'x', y: 'lcl', stroke: 'currentColor', strokeDasharray: '4,4' }),
      Plot.ruleY(layers.center, { y: 'y', stroke: 'currentColor' }),
      Plot.line(layers.smooth, { x: 'x', y: 'y', stroke: 'currentColor', tip: true }),
      Plot.dot(layers.points, { x: 'x', y: 'y', fill: 'phase', r: 3 }),
    ];
  }
  return {
    marginLeft: 66,
    marginBottom: 52,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks,
  };
}
