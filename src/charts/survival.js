// Survival / cumulative-incidence curves (Kaplan–Meier, adjusted Cox curves, cumulative incidence),
// from rStats.js /plot (result.plotData: layers.steps, layers.censor). Colours come from PlotChart.

/**
 * data: { steps, censor, groups, showBand, unitDomain, labels: { x, y, censored } }
 * steps: [{ group, x, y, ymin, ymax }]; censor: [{ group, x, y, n }]
 */
export function survivalSpec(Plot, context, { steps, censor, groups, showBand, unitDomain, labels }) {
  const marks = [];
  if (showBand) marks.push(Plot.areaY(steps, { x: 'x', y1: 'ymin', y2: 'ymax', z: 'group', fill: 'group', fillOpacity: 0.14, curve: 'step-after' }));
  marks.push(
    Plot.line(steps, { x: 'x', y: 'y', stroke: 'group', curve: 'step-after', tip: true }),
    Plot.dot(censor, { x: 'x', y: 'y', stroke: 'group', symbol: 'cross', title: (d) => d.group + ': ' + d.n + ' ' + labels.censored }),
  );
  return {
    marginLeft: 64,
    marginBottom: 52,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y, ...(unitDomain ? { domain: [0, 1] } : {}) },
    color: { legend: groups.length > 1, domain: groups },
    marks,
  };
}
