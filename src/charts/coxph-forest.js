// Cox proportional-hazards forest plot: hazard ratios with confidence intervals, from rStats.js
// /plot data (result.plotData.layers.rows). Colours come from PlotChart.

/**
 * data: { rows: [{ label, estimate, lower, upper, term, reference }], labels: { x } }
 * rows includes reference levels (estimate/lower/upper are not finite for those); only
 * non-reference rows get an interval rule.
 */
export function coxphForestSpec(Plot, context, { rows, labels }) {
  const estimated = rows.filter((row) => !row.reference);
  return {
    marginLeft: 150,
    marginBottom: 56,
    grid: true,
    x: { type: 'log', label: labels.x },
    y: { label: null, domain: rows.map((row) => row.label) },
    color: { legend: false },
    marks: [
      Plot.ruleX([1], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.7 }),
      Plot.ruleY(estimated, { y: 'label', x1: 'lower', x2: 'upper', stroke: 'term' }),
      Plot.dot(rows, { x: 'estimate', y: 'label', fill: 'term', r: 4, tip: true }),
    ],
  };
}
