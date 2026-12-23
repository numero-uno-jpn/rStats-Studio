// Cox proportional-hazards forest plot: hazard ratios with confidence intervals, from rStats.js
// /plot data (result.plotData.layers.rows). Colours come from PlotChart.

/** A ratio in plain decimals. */
export const ratioText = (value) => String(Number(value.toPrecision(6)));

/** Whether the ticks span so little that all of them have room for a number. */
export function isNarrow(rows) {
  const ends = [1, ...rows.flatMap((row) => [row.estimate, row.lower, row.upper])].filter((value) => Number.isFinite(value) && value > 0);
  return Math.max(...ends) / Math.min(...ends) < 3;
}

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
    // Plain decimals: the default of a log scale writes 0.86 as 860m (1e-9 stays short).
    x: { type: 'log', label: labels.x, tickFormat: '~g' },
    y: { label: null, domain: rows.map((row) => row.label) },
    color: { legend: false },
    marks: [
      // A log scale leaves out some of the numbers, which over a narrow range are missed; those of an axis with a text are kept.
      ...(isNarrow(estimated) ? [Plot.axisX({ text: ratioText })] : []),
      Plot.ruleX([1], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.7 }),
      Plot.ruleY(estimated, { y: 'label', x1: 'lower', x2: 'upper', stroke: 'term' }),
      Plot.dot(rows, { x: 'estimate', y: 'label', fill: 'term', r: 4, tip: true }),
    ],
  };
}
