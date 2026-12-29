// Bland–Altman plot: the paired means and differences with the mean difference and the limits of
// agreement, from rStats.js /plot blandAltmanData (result.plotData). Colours come from PlotChart.
import { textSize } from './figure-look.js';
import { namesWidth, shortened } from './chart-names.js';

/**
 * data: { points: [{ x, y, index }], lines: [{ label, value, mean, text }] } (labels already translated)
 * labels: { x, y, pair }
 */
export function blandAltmanSpec(Plot, context, { points, lines, labels }) {
  // Each line has its name and its value at the right end. A long name is cut where it would leave too little for the points.
  const size = textSize(context);
  const values = namesWidth(lines.map(({ text }) => text ?? ''), size);
  const names = Math.max(values, namesWidth(lines.map(({ label }) => label), size, Math.max(90, (context.width ?? Infinity) - 80 - 18 - 110)));
  const beside = (dy, text, fontWeight) => Plot.text(lines, { y: 'value', frameAnchor: 'right', textAnchor: 'start', dx: 8, dy, title: 'label', text: text === 'label' ? (d) => shortened(d.label, size, names) : text, className: text === 'text' ? 'figure-value' : 'figure-name', fontWeight, fill: 'currentColor' });
  return {
    marginLeft: 66,
    marginRight: Math.round(names) + 18,
    marginBottom: 54,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      Plot.ruleY(lines.filter(({ mean }) => mean), { y: 'value', stroke: 'currentColor', strokeWidth: 1.6 }),
      Plot.ruleY(lines.filter(({ mean }) => !mean), { y: 'value', stroke: 'currentColor', strokeDasharray: '5,4', strokeWidth: 1.4 }),
      beside(-7, 'label', 600),
      beside(8, 'text', 400),
      Plot.dot(points, { x: 'x', y: 'y', r: 3.5, fill: 'currentColor', fillOpacity: 0.4, crowd: true, title: (d) => labels.pair + ' ' + d.index, tip: true }),
    ],
  };
}
