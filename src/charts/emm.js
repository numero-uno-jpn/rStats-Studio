// Estimated marginal means: the mean/interval forest plot and the interaction line plot, from
// rStats.js /plot emmeans data (result.plotData, result.interactionData). Colours come from PlotChart.

/** data: { rows: [{ 'pri.fac', the.emmean, lower.CL, upper.CL, estimateLabel }], labels: { x } } */
export function emmMeansSpec(Plot, context, { rows, labels }) {
  const marks = rows.length
    ? [
        Plot.ruleY(rows, { x1: 'lower.CL', x2: 'upper.CL', y: 'pri.fac', stroke: 'currentColor', strokeOpacity: 0.7 }),
        Plot.dot(rows, { x: 'the.emmean', y: 'pri.fac', fill: 'currentColor', r: 4, title: (d) => String(d['pri.fac']) + ': ' + d.estimateLabel, tip: true }),
      ]
    : [];
  return {
    marginLeft: 130,
    marginBottom: 54,
    grid: true,
    x: { label: labels.x },
    y: { label: null },
    marks,
  };
}

/** data: { lines: [{ xvar, yvar, tvar, yvarLabel }], showLegend: boolean, labels: { x, y } } */
export function emmInteractionSpec(Plot, context, { lines, showLegend, labels }) {
  const marks = lines.length
    ? [
        Plot.line(lines, { x: 'xvar', y: 'yvar', z: 'tvar', stroke: 'tvar', strokeWidth: 2, tip: true }),
        Plot.dot(lines, { x: 'xvar', y: 'yvar', fill: 'tvar', title: (d) => String(d.tvar) + ': ' + d.yvarLabel }),
      ]
    : [];
  return {
    marginLeft: 72,
    marginBottom: 58,
    grid: true,
    color: { legend: showLegend },
    x: { label: labels.x },
    y: { label: labels.y },
    marks,
  };
}
