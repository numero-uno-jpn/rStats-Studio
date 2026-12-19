// Classical multidimensional scaling: the configuration plot, from rStats.js
// result.plotData.observations. Colours come from PlotChart.

/** data: { rows: [{ x, y?, label }], two: boolean, labels: { x, y } } */
export function mdsConfigurationSpec(Plot, context, { rows, two, labels }) {
  const atZero = () => 0;
  return {
    marginLeft: 62,
    marginBottom: 52,
    x: { label: labels.x, grid: true },
    ...(two ? { y: { label: labels.y, grid: true } } : { y: { axis: null } }),
    marks: [
      Plot.ruleX([0], { strokeOpacity: 0.35, stroke: 'currentColor' }),
      ...(two ? [Plot.ruleY([0], { strokeOpacity: 0.35, stroke: 'currentColor' })] : []),
      Plot.dot(rows, { x: 'x', y: two ? 'y' : atZero, r: 4.5, fill: 'currentColor', fillOpacity: 0.78, title: 'label', tip: true }),
      Plot.text(rows, { x: 'x', y: two ? 'y' : atZero, text: 'label', dy: -9, fontSize: 11, fill: 'currentColor' }),
    ],
  };
}
