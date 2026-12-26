// Correspondence analysis: the row/column category map and the scree (principal inertia) plot,
// from rStats.js result.plotData / result.summary.scree. Colours come from PlotChart.

import { textSize } from './figure-look.js';
import { nameLabels } from './svg-mark.js';

/**
 * data: { rows, columns, points, two, labels: { x, y, row, column, map } }
 * rows/columns: [{ x, y, label, side }]; points = rows.concat(columns) (text labels)
 */
export function correspondenceMapSpec(Plot, context, { rows, columns, points, two, labels }) {
  const atZero = () => 0;
  return {
    marginLeft: 62,
    marginBottom: 52,
    color: { domain: [labels.row, labels.column] },
    symbol: { legend: true, domain: [labels.row, labels.column], range: ['circle', 'diamond'] },
    x: { label: labels.x, grid: true, inset: 36 },
    ...(two ? { y: { label: labels.y, grid: true, insetTop: 18, insetBottom: 0 } } : { y: { axis: null } }),
    marks: [
      Plot.ruleX([0], { strokeOpacity: 0.35, stroke: 'currentColor' }),
      ...(two ? [Plot.ruleY([0], { strokeOpacity: 0.35, stroke: 'currentColor' })] : []),
      Plot.dot(rows, { x: 'x', y: two ? 'y' : atZero, fill: 'side', symbol: 'side', r: 5, title: 'label', tip: true }),
      Plot.dot(columns, { x: 'x', y: two ? 'y' : atZero, fill: 'side', symbol: 'side', r: 5, title: 'label', tip: true }),
      nameLabels(points.map(({ x, y, label }) => ({ x, y: two ? y : 0, name: String(label), r: 5 })), { fontSize: textSize(context), background: context.colors?.background }),
    ],
  };
}

/** data: { bars: [{ dimension, inertia, percent }], labels: { x, y } } */
export function screePlotSpec(Plot, context, { bars, labels }) {
  return {
    marginLeft: 62,
    marginBottom: 45,
    x: { label: labels.x },
    y: { label: labels.y, grid: true, insetTop: 18, insetBottom: 0 },
    marks: [Plot.barY(bars, { x: 'dimension', y: 'inertia', fill: 'currentColor', title: (d) => d.percent.toFixed(2) + '%', tip: true })],
  };
}
