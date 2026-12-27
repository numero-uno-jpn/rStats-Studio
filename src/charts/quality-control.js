// Statistical process control charts (Shewhart, CUSUM, EWMA), from rStats.js /plot data
// (result.plotData.layers). Colours come from PlotChart.
import { textSize } from './figure-look.js';
import { textWidth } from './chart-names.js';

/**
 * data: { chartType: 'shewhart'|'cusum'|'ewma', layers, labels: { x, y, signal }, format }
 * shewhart layers: { limits: [{ x, ucl, center, lcl }], points: [{ x, y, status, phase, label }] }
 * cusum layers: { boundaries: [{ y }], sums: [{ x, y, side, violation }] }
 * ewma layers: { smooth: [{ x, ucl, lcl, y, violation }], center: [{ y }], points: [{ x, y, phase }] }
 */
export function qualityControlSpec(Plot, context, { chartType, layers, labels, format = String }) {
  const dashed = { stroke: 'currentColor', strokeDasharray: '4,4' };
  // Signals differ in shape and size too, not only in colour.
  const signalColour = context.colors?.series?.[1] ?? 'currentColor';
  const plain = (rows) => Plot.dot(rows, { x: 'x', y: 'y', fill: 'currentColor', r: 3, tip: true });
  let marks;
  let ends;
  let flagged;
  if (chartType === 'shewhart') {
    const last = layers.limits.at(-1) ?? {};
    ends = [['UCL', last.ucl], ['CL', last.center], ['LCL', last.lcl]];
    flagged = layers.points.filter(({ status }) => !['in', 'in control'].includes(status));
    marks = [
      Plot.line(layers.limits, { x: 'x', y: 'ucl', ...dashed }),
      Plot.line(layers.limits, { x: 'x', y: 'center', stroke: 'currentColor' }),
      Plot.line(layers.limits, { x: 'x', y: 'lcl', ...dashed }),
      Plot.line(layers.points, { x: 'x', y: 'y', stroke: 'currentColor', strokeOpacity: 0.5 }),
      plain(layers.points.filter((point) => !flagged.includes(point))),
    ];
  } else if (chartType === 'cusum') {
    ends = layers.boundaries.map(({ y }) => ['', y]);
    flagged = layers.sums.filter(({ violation }) => violation);
    marks = [
      Plot.ruleY(layers.boundaries, { y: 'y', ...dashed }),
      Plot.ruleY([0], { stroke: 'currentColor' }),
      Plot.line(layers.sums, { x: 'x', y: 'y', z: 'side', stroke: 'currentColor', strokeOpacity: 0.5 }),
      plain(layers.sums.filter(({ violation }) => !violation)),
    ];
  } else {
    const last = layers.smooth.at(-1) ?? {};
    ends = [['UCL', last.ucl], ['CL', layers.center.at(-1)?.y], ['LCL', last.lcl]];
    flagged = layers.smooth.filter(({ violation }) => violation);
    marks = [
      Plot.line(layers.smooth, { x: 'x', y: 'ucl', ...dashed }),
      Plot.line(layers.smooth, { x: 'x', y: 'lcl', ...dashed }),
      Plot.ruleY(layers.center, { y: 'y', stroke: 'currentColor' }),
      Plot.line(layers.smooth, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth: 1.8, tip: true }),
      Plot.dot(layers.points, { x: 'x', y: 'y', stroke: 'currentColor', strokeOpacity: 0.6, r: 2.5 }),
    ];
  }
  // The limits by their usual short names, with their values, at the right end.
  const named = ends.filter(([, y]) => Number.isFinite(y)).map(([name, y]) => ({ y, text: `${name ? `${name} = ` : ''}${format(y)}` }));
  return {
    marginTop: 28,
    marginLeft: 66,
    marginRight: Math.round(Math.max(0, ...named.map(({ text }) => textWidth(text, textSize(context))))) + 16,
    marginBottom: 52,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      ...marks,
      Plot.dot(flagged, { x: 'x', y: 'y', fill: signalColour, stroke: 'currentColor', symbol: 'diamond', r: 6, tip: true }),
      Plot.text(named, { y: 'y', text: 'text', className: 'figure-value', frameAnchor: 'right', textAnchor: 'start', dx: 6, fill: 'currentColor' }),
      ...(flagged.length && labels.signal ? [Plot.text([`◆ ${labels.signal}`], { text: (d) => d, frameAnchor: 'top-left', dy: -18, fill: signalColour })] : []),
    ],
  };
}
