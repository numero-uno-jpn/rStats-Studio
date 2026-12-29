// Multivariate analyses: the PCA biplot, the k-means cluster scatter, the hierarchical-clustering
// dendrogram, and the silhouette-width bar chart, from rStats.js result.plotData /
// result.silhouette. Colours come from PlotChart.
import { textSize } from './figure-look.js';
import { namesWidth } from './chart-names.js';

/**
 * data: { observations: [{ x, y, index }], variables: [{ x, y, variable, group }], labels: { x, y, observations, variables } }
 * variables rows carry a constant `group` field (the translated "Variables" label) so the loading
 * arrows and their text pick up a colour from the theme's series scale; observations stay neutral.
 */
export function multivariatePcaSpec(Plot, context, { observations, variables, labels }) {
  // The arrows show directions and relative lengths: all of them are drawn with one factor, to fit the points.
  const reach = (rows) => rows.reduce((most, { x, y }) => Math.max(most, Math.abs(x), Math.abs(y)), 0);
  const factor = observations.length && reach(variables) > 0 ? (0.85 * reach(observations)) / reach(variables) : 1;
  const arrows = variables.map((row) => ({ ...row, x: row.x * factor, y: row.y * factor }));
  return {
    marginLeft: 58,
    marginBottom: 48,
    color: { domain: variables.length ? [labels.variables] : [] },
    x: { label: labels.x, insetLeft: 24, insetRight: 24 + Math.min(110, namesWidth(variables.map(({ variable }) => String(variable)), textSize(context))) },
    y: { label: labels.y, inset: 16 },
    marks: [
      Plot.ruleX([0], { strokeOpacity: 0.35, stroke: 'currentColor' }),
      Plot.ruleY([0], { strokeOpacity: 0.35, stroke: 'currentColor' }),
      Plot.dot(observations, { x: 'x', y: 'y', r: 3.2, fill: 'currentColor', fillOpacity: 0.68, crowd: true, title: (d) => labels.observations + ' ' + d.index, tip: true }),
      Plot.arrow(arrows, { x1: 0, y1: 0, x2: 'x', y2: 'y', stroke: 'group', strokeWidth: 1.8 }),
      ...[1, -1].map((side) => Plot.text(arrows.filter(({ x }) => (x >= 0 ? 1 : -1) === side), { x: 'x', y: 'y', text: 'variable', className: 'figure-name', dx: 7 * side, textAnchor: side > 0 ? 'start' : 'end', stroke: context.colors?.background ?? 'white', strokeWidth: 4, fill: 'group', fontSize: 12 })),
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
      Plot.dot(observations, { x: 'x', y: 'y', fill: 'cluster', r: 3.5, fillOpacity: 0.72, crowd: true, title: (d) => d.titleLabel, tip: true }),
      Plot.dot(centers, { x: 'x', y: 'y', symbol: 'cross', stroke: 'currentColor', strokeWidth: 2.2, r: 8, title: (d) => d.titleLabel, tip: true }),
      Plot.text(centers, { x: 'x', y: 'y', text: (d) => d.mark, className: 'figure-name', dx: 9, dy: -8, fill: 'currentColor', fontWeight: 'bold' }),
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
      Plot.text(leaves, { x: 'x', y: 'y', text: 'label', className: 'figure-name', rotate: -55, textAnchor: 'end', dy: 8, fontSize: 10, fill: 'currentColor' }),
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
