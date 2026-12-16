// Ordinal logistic regression: predicted category probability curves, from rStats.js
// result.plotData.layers.curves. Colours come from PlotChart.

/** data: { curves: [{ x, prob, category, probLabel }], numeric: boolean, labels: { x, y, category } } */
export function ordinalProbabilitiesSpec(Plot, context, { curves, numeric, labels }) {
  return {
    marginLeft: 60,
    marginBottom: 48,
    color: { legend: true, label: labels.category },
    x: { label: labels.x, grid: numeric },
    y: { label: labels.y, domain: [0, 1], grid: true },
    marks: [
      ...(numeric ? [Plot.line(curves, { x: 'x', y: 'prob', z: 'category', stroke: 'category', strokeWidth: 2, tip: true })] : []),
      Plot.dot(curves, { x: 'x', y: 'prob', fill: 'category', r: 3, opacity: 0.7, title: (d) => d.category + ' · ' + d.probLabel, tip: true }),
    ],
  };
}
