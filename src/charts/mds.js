// Classical multidimensional scaling: the configuration plot, from rStats.js
// result.plotData.observations. Colours come from PlotChart.

import { textSize } from './figure-look.js';
import { nameLabels } from './svg-mark.js';

/** data: { rows: [{ x, y?, label }], two: boolean, labels: { x, y } } */
export function mdsConfigurationSpec(Plot, context, { rows, two, labels }) {
  const atZero = () => 0;
  return {
    marginLeft: 62,
    marginBottom: 52,
    x: { label: labels.x, grid: true, inset: 36 },
    ...(two ? { y: { label: labels.y, grid: true, insetTop: 18, insetBottom: 0 } } : { y: { axis: null } }),
    marks: [
      Plot.ruleX([0], { strokeOpacity: 0.35, stroke: 'currentColor' }),
      ...(two ? [Plot.ruleY([0], { strokeOpacity: 0.35, stroke: 'currentColor' })] : []),
      Plot.dot(rows, { x: 'x', y: two ? 'y' : atZero, r: 4.5, fill: 'currentColor', fillOpacity: 0.78, title: 'label', tip: true }),
      nameLabels(rows.map(({ x, y, label }) => ({ x, y: two ? y : 0, name: String(label), r: 4.5 })), { fontSize: textSize(context), background: context.colors?.background }),
    ],
  };
}
