// Linear discriminant analysis: the discriminant-score scatter (or one-dimensional strip plot when
// only LD1 is available), from rStats.js result.plotData.scores. Colours come from PlotChart.

/** data: { rows: [{ x, y?, group, label, predicted }], two: boolean, labels: { x, y, group } } */
export function ldaScoresSpec(Plot, context, { rows, two, labels }) {
  return {
    marginLeft: 62,
    marginBottom: 52,
    color: {},
    symbol: { legend: true, label: labels.group },
    x: { label: labels.x, grid: true, inset: 10 },
    ...(two ? { y: { label: labels.y, grid: true } } : { y: { label: labels.group } }),
    marks: [
      Plot.dot(rows, {
        x: 'x', ...(two ? { y: 'y' } : { y: 'group' }), fill: 'group', symbol: 'group', r: 4.2, fillOpacity: 0.78, tip: true,
        title: (d) => d.label + ' · ' + d.group + ' · ' + d.predicted,
      }),
      ...(two ? [] : [Plot.ruleX([0], { strokeOpacity: 0.35, stroke: 'currentColor' })]),
    ],
  };
}
