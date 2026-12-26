// Ordinal logistic regression: predicted category probability curves, from rStats.js
// result.plotData.layers.curves. Colours come from PlotChart.

import { groupsOf, kindsOfLines, lineLegend } from './line-legend.js';

/** data: { curves: [{ x, prob, category, probLabel }], numeric: boolean, labels: { x, y, category } } */
export function ordinalProbabilitiesSpec(Plot, context, { curves, numeric, labels }) {
  const categories = groupsOf(curves, 'category');
  const legend = numeric ? lineLegend(categories, { width: context.width, fontSize: context.look?.fontSize, title: labels.category }) : null;
  return {
    marginTop: 14 + (legend?.height ?? 0),
    marginLeft: 60,
    marginBottom: 48,
    color: { domain: categories },
    ...(numeric ? {} : { symbol: { legend: true, domain: categories, label: labels.category } }),
    x: { label: labels.x, grid: numeric, ...(numeric ? {} : { domain: groupsOf(curves, 'x') }) },
    y: { label: labels.y, domain: [0, 1], grid: true },
    marks: [
      ...(numeric ? [...kindsOfLines(Plot, curves, categories, { field: 'category', x: 'x', y: 'prob', tip: true }), legend.mark] : []),
      Plot.dot(curves, { x: 'x', y: 'prob', fill: 'category', ...(numeric ? { r: 3 } : { symbol: 'category', r: 4.5 }), opacity: 0.7, title: (d) => d.category + ' · ' + d.probLabel, tip: true }),
    ],
  };
}
