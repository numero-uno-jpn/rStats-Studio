// Cox proportional-hazards diagnostics: scaled Schoenfeld residuals vs. transformed time (a chart for each term), from
// rStats.js cox.zph() output. Colours come from PlotChart.

/** data: { points: [{ time, residual, term, residualLabel }], labels: { x, y } } */
export function coxphZphSpec(Plot, context, { points, labels }) {
  return {
    marginLeft: 58,
    marginBottom: 48,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      Plot.ruleY([0], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.7 }),
      Plot.dot(points, { x: 'time', y: 'residual', stroke: 'currentColor', strokeOpacity: 0.6, title: (d) => d.term + ': ' + d.residualLabel, r: 2.5, tip: true }),
    ],
  };
}
