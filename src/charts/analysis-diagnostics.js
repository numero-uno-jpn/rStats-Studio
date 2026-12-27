// Regression diagnostic panels (residuals vs. fitted, QQ, scale-location, leverage), from
// rStats.js /plot diagnostics data (result.plotData.layers). Colours come from PlotChart.

const rowTitle = (labels) => (d) => labels.row + ' ' + d.row;

/** data: { points: [{ x, y, row }], smooth: [{ x, y }], labels: { x, y, row } } */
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

/** data: { points: [{ x, y, row }], labels: { x, y, row } } */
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

/** data: { points: [{ x, y, row }], smooth: [{ x, y }], labels: { x, y, row } } */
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
  const values = [0, ...points, ...smooth].map((point) => point.y ?? point).filter(Number.isFinite);
  const [low, high] = values.reduce(([min, max], value) => [Math.min(min, value), Math.max(max, value)], [0, 0]);
  const room = (high - low) * 0.08 || 1;
  const domain = [low - room, high + room];
  const seen = contours.filter(({ y }) => y >= domain[0] && y <= domain[1]);
  const side = (d) => String(d.level) + ':' + d.side;
  return {
    marginLeft: 48,
    marginBottom: 42,
    grid: true,
    x: { label: labels.x },
    marginRight: 34,
    y: { label: labels.y, domain },
    marks: [
      Plot.text(seen, Plot.selectLast({ x: 'x', y: 'y', z: side, text: (d) => String(d.level), className: 'figure-value', textAnchor: 'start', dx: 4, fill: 'currentColor' })),
      Plot.line(seen, { x: 'x', y: 'y', z: side, stroke: 'currentColor', strokeOpacity: 0.35, strokeDasharray: '3,3' }),
      Plot.ruleY([0], { stroke: 'currentColor' }),
      Plot.dot(points, { x: 'x', y: 'y', stroke: 'currentColor', title: rowTitle(labels), tip: true }),
      Plot.line(smooth, { x: 'x', y: 'y', stroke: 'currentColor' }),
    ],
  };
}
