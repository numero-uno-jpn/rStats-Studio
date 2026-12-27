// Network meta-analysis: the treatment network graph, from rStats.js /plot network data
// (result.graphData.layers). Colours come from PlotChart; node labels take the theme's background
// colour (context.colors) so they stay legible against the node fill in every theme.

import { textSize } from './figure-look.js';

/** data: { nodes: [{ x, y, label }], edges: [{ x1, y1, x2, y2, from, to, studies }], labels: { studies } } */
export function networkGraphSpec(Plot, context, { nodes, edges, labels }) {
  return {
    aspectRatio: 1,
    x: { domain: [-1.25, 1.25], axis: null },
    y: { domain: [-1.25, 1.25], axis: null },
    marks: [
      Plot.link(edges, {
        x1: 'x1', y1: 'y1', x2: 'x2', y2: 'y2', stroke: 'currentColor', strokeOpacity: 0.6,
        strokeWidth: (d) => 1 + Math.log2(d.studies), title: (d) => d.from + ' – ' + d.to + ': ' + d.studies + ' ' + labels.studies, tip: true,
      }),
      Plot.dot(nodes, { x: 'x', y: 'y', r: 13, fill: 'currentColor' }),
      Plot.text(nodes, { x: 'x', y: 'y', text: 'label', className: 'figure-name', fill: context.colors?.background ?? 'currentColor', fontWeight: 700, fontSize: textSize(context) }),
    ],
  };
}
