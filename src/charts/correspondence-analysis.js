// Correspondence analysis: the row/column category map and the scree (principal inertia) plot,
// from rStats.js result.plotData / result.summary.scree. Colours come from PlotChart.

/**
 * data: { rows, columns, points, two, labels: { x, y, row, column, map } }
 * rows/columns: [{ x, y, label, side }]; points = rows.concat(columns) (text labels)
 */
export function correspondenceMapSpec(Plot, context, { rows, columns, points, two, labels }) {
  const atZero = () => 0;
  return {
    marginLeft: 62,
    marginBottom: 52,
    color: { legend: true, label: labels.map, domain: [labels.row, labels.column] },
    x: { label: labels.x, grid: true },
    ...(two ? { y: { label: labels.y, grid: true } } : { y: { axis: null } }),
    marks: [
      Plot.ruleX([0], { strokeOpacity: 0.35, stroke: 'currentColor' }),
      ...(two ? [Plot.ruleY([0], { strokeOpacity: 0.35, stroke: 'currentColor' })] : []),
      Plot.dot(rows, { x: 'x', y: two ? 'y' : atZero, fill: 'side', symbol: 'circle', r: 5, title: 'label', tip: true }),
      Plot.dot(columns, { x: 'x', y: two ? 'y' : atZero, fill: 'side', symbol: 'diamond', r: 5, title: 'label', tip: true }),
      Plot.text(points, { x: 'x', y: two ? 'y' : atZero, text: 'label', dy: -9, fontSize: 11, fill: 'currentColor' }),
    ],
  };
}

/** data: { bars: [{ dimension, inertia, percent }], labels: { x, y } } */
export function screePlotSpec(Plot, context, { bars, labels }) {
  return {
    marginLeft: 62,
    marginBottom: 45,
    x: { label: labels.x },
    y: { label: labels.y, grid: true },
    marks: [Plot.barY(bars, { x: 'dimension', y: 'inertia', fill: 'currentColor', title: (d) => d.percent.toFixed(2) + '%', tip: true })],
  };
}
