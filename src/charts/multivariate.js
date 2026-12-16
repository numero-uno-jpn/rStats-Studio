// Multivariate analyses: the PCA biplot, the k-means cluster scatter, the hierarchical-clustering
// dendrogram, and the silhouette-width bar chart, from rStats.js result.plotData /
// result.silhouette. Colours come from PlotChart.

/**
 * data: { observations: [{ x, y, index }], variables: [{ x, y, variable, group }], labels: { x, y, observations, variables } }
 * variables rows carry a constant `group` field (the translated "Variables" label) so the loading
 * arrows and their text pick up a colour from the theme's series scale; observations stay neutral.
 */
export function multivariatePcaSpec(Plot, context, { observations, variables, labels }) {
  return {
    marginLeft: 58,
    marginBottom: 48,
    color: { domain: variables.length ? [labels.variables] : [] },
    x: { label: labels.x, grid: true },
    y: { label: labels.y, grid: true },
    marks: [
      Plot.ruleX([0], { strokeOpacity: 0.35, stroke: 'currentColor' }),
      Plot.ruleY([0], { strokeOpacity: 0.35, stroke: 'currentColor' }),
      Plot.dot(observations, { x: 'x', y: 'y', r: 3.2, fill: 'currentColor', fillOpacity: 0.68, title: (d) => labels.observations + ' ' + d.index, tip: true }),
      Plot.link(variables, { x1: 0, y1: 0, x2: 'x', y2: 'y', stroke: 'group', strokeWidth: 1.8 }),
      Plot.text(variables, { x: 'x', y: 'y', text: 'variable', dy: -8, fill: 'group', fontSize: 11 }),
    ],
  };
}

/** data: { observations: [{ x, y, cluster, titleLabel }], centers: [{ x, y, cluster, titleLabel, mark }], labels: { x, y, cluster } } */
export function multivariateKmeansSpec(Plot, context, { observations, centers, labels }) {
  return {
    marginLeft: 58,
    marginBottom: 48,
    color: { legend: true, label: labels.cluster },
    x: { label: labels.x, grid: true },
    y: { label: labels.y, grid: true },
    marks: [
      Plot.dot(observations, { x: 'x', y: 'y', fill: 'cluster', r: 3.5, fillOpacity: 0.72, title: (d) => d.titleLabel, tip: true }),
      Plot.dot(centers, { x: 'x', y: 'y', symbol: 'cross', stroke: 'currentColor', strokeWidth: 2.2, r: 8, title: (d) => d.titleLabel, tip: true }),
      Plot.text(centers, { x: 'x', y: 'y', text: (d) => d.mark, dx: 9, dy: -8, fill: 'currentColor', fontWeight: 'bold' }),
    ],
  };
}

/** data: { segments: [{ x1, y1, x2, y2 }], leaves: [{ x, y, label }], labels: { observations, height } } */
export function multivariateClusterSpec(Plot, context, { segments, leaves, labels }) {
  return {
    marginLeft: 52,
    marginBottom: 105,
    x: { label: labels.observations, tickFormat: () => '', tickSize: 0 },
    y: { label: labels.height, grid: true },
    marks: [
      Plot.link(segments, { x1: 'x1', y1: 'y1', x2: 'x2', y2: 'y2', stroke: 'currentColor', strokeWidth: 1.5 }),
      Plot.text(leaves, { x: 'x', y: 'y', text: 'label', rotate: -55, textAnchor: 'end', dy: 8, fontSize: 10, fill: 'currentColor' }),
    ],
  };
}

/** data: { widths: [{ observation, width, cluster, titleLabel }], labels: { observations, silhouette } } */
export function multivariateSilhouetteSpec(Plot, context, { widths, labels }) {
  return {
    marginLeft: 58,
    marginBottom: 48,
    x: { label: labels.observations },
    y: { label: labels.silhouette, domain: [-1, 1], grid: true },
    marks: [
      Plot.ruleY([0], { strokeOpacity: 0.55, stroke: 'currentColor' }),
      Plot.barY(widths, { x: 'observation', y: 'width', fill: 'cluster', title: (d) => d.titleLabel, tip: true }),
    ],
  };
}
