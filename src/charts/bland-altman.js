// Bland–Altman plot: the paired means and differences with the mean difference and the limits of
// agreement, from rStats.js /plot blandAltmanData (result.plotData). Colours come from PlotChart.

/**
 * data: { points: [{ x, y, index }], lines: [{ label, value, mean }] } (labels already translated)
 * labels: { x, y, pair }
 */
export function blandAltmanSpec(Plot, context, { points, lines, labels }) {
  return {
    marginLeft: 66,
    marginBottom: 54,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    color: { legend: true, domain: lines.map((line) => line.label) },
    marks: [
      Plot.ruleY(lines, { y: 'value', stroke: 'label', strokeDasharray: (d) => (d.mean ? null : '5,4'), strokeWidth: 1.6 }),
      Plot.dot(points, { x: 'x', y: 'y', r: 3.5, opacity: 0.75, stroke: 'currentColor', title: (d) => labels.pair + ' ' + d.index, tip: true }),
    ],
  };
}
