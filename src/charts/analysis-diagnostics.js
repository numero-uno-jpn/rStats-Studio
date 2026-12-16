// Regression diagnostic panels (residuals vs. fitted, QQ, scale-location, leverage), from
// rStats.js /plot diagnostics data (result.plotData.layers). Colours come from PlotChart.

const rowTitle = (labels) => (d) => labels.row + ' ' + (d.index + 1);

/** data: { points: [{ x, y, index }], smooth: [{ x, y }], labels: { x, y, row } } */
export function residualsFittedSpec(Plot, context, { points, smooth, labels }) {
  return {
    marginLeft: 48,
    marginBottom: 42,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      Plot.ruleY([0], { stroke: 'currentColor' }),
      Plot.dot(points, { x: 'x', y: 'y', stroke: 'currentColor', title: rowTitle(labels), tip: true }),
      Plot.line(smooth, { x: 'x', y: 'y', stroke: 'currentColor' }),
    ],
  };
}

/** data: { points: [{ x, y, index }], labels: { x, y, row } } */
export function qqSpec(Plot, context, { points, labels }) {
  return {
    marginLeft: 48,
    marginBottom: 42,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      Plot.dot(points, { x: 'x', y: 'y', stroke: 'currentColor', title: rowTitle(labels), tip: true }),
    ],
  };
}

/** data: { points: [{ x, y, index }], smooth: [{ x, y }], labels: { x, y, row } } */
export function scaleLocationSpec(Plot, context, { points, smooth, labels }) {
  return {
    marginLeft: 48,
    marginBottom: 42,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      Plot.dot(points, { x: 'x', y: 'y', stroke: 'currentColor', title: rowTitle(labels), tip: true }),
      Plot.line(smooth, { x: 'x', y: 'y', stroke: 'currentColor' }),
    ],
  };
}

/** data: { points, smooth, contours: [{ x, y, level, side }], labels: { x, y, row } } */
export function leverageSpec(Plot, context, { points, smooth, contours, labels }) {
  return {
    marginLeft: 48,
    marginBottom: 42,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      Plot.line(contours, { x: 'x', y: 'y', z: (d) => String(d.level) + ':' + d.side, stroke: 'currentColor', strokeOpacity: 0.35, strokeDasharray: '3,3' }),
      Plot.ruleY([0], { stroke: 'currentColor' }),
      Plot.dot(points, { x: 'x', y: 'y', stroke: 'currentColor', title: rowTitle(labels), tip: true }),
      Plot.line(smooth, { x: 'x', y: 'y', stroke: 'currentColor' }),
    ],
  };
}
