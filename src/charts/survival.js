// Survival / cumulative-incidence curves (Kaplan–Meier, adjusted Cox curves, cumulative incidence),
// from rStats.js /plot (result.plotData: layers.steps, layers.censor). Colours come from PlotChart.

/**
 * data: { steps, censor, groups, showBand, unitDomain (a probability: shown in %), labels: { x, y, censored }, range (colours of the groups) }
 * steps: [{ group, x, y, ymin, ymax }]; censor: [{ group, x, y, n }]
 */
export function survivalSpec(Plot, context, { steps, censor, groups, showBand, unitDomain, labels, range }) {
  const marks = [];
  if (showBand) marks.push(Plot.areaY(steps, { x: 'x', y1: 'ymin', y2: 'ymax', z: 'group', fill: 'group', fillOpacity: 0.14, curve: 'step-after' }));
  marks.push(
    Plot.line(steps, { x: 'x', y: 'y', stroke: 'group', curve: 'step-after', tip: true }),
    Plot.dot(censor, { x: 'x', y: 'y', stroke: 'group', symbol: 'plus', r: 5, strokeWidth: 1.8, title: (d) => d.group + ': ' + d.n + ' ' + labels.censored }),
  );
  return {
    marginLeft: 64,
    marginBottom: 52,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y, ...(unitDomain ? { domain: [0, 1], percent: false, tickFormat: (value) => `${Math.round(value * 100)}%` } : {}) },
    color: { legend: groups.length > 1, domain: groups, ...(range ? { range } : {}) },
    marks,
  };
}
