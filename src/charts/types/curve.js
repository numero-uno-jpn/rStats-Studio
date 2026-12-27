import { ratioAxis } from '../ratio-axis.js';

// Curves computed for a result (power, distributions, ROC over time, forecasts, trees, …). Not a type of the chart
// builder: the layers are given by the figures of the analyses.
export async function data() { throw new Error('The curves come from a result.'); }

const DASHES = [undefined, '7,4', '2,3', '9,3,2,3'];

/**
 * layers: { groups: names of the lines in order, lines: [{ x, y, name }], bands: [[{ x, lower, upper }]] (widest first), area: [{ x, y }],
 *   points: [{ x, y }], bars: [{ x, y, inside, name }], segments: [{ x1, y1, x2, y2, dashed }], labels: [{ x, y, text }],
 *   level: a height that means "no effect", log: whether the heights are ratios }
 */
export function draw({ Plot, layers, colourField, groupField, r, strokeWidth, opacity, ink }) {
  const { groups = [], lines = [], bands = [], area = [], points = [], bars = [], segments = [], labels = [], level, log } = layers;
  const heights = log ? [...lines.map(({ y }) => y), ...bands.flat().flatMap(({ lower, upper }) => [lower, upper])].filter((value) => value > 0 && Number.isFinite(value)) : [];
  const named = Boolean(groupField);
  const colour = colourField ? 'name' : ink;
  const names = groups.length ? groups : [undefined];
  return {
    marks: [
      ...(level === undefined ? [] : [Plot.ruleY([level], { stroke: 'currentColor', strokeOpacity: 0.5, strokeDasharray: '4,4' })]),
      ...bands.map((band) => Plot.areaY(band, { x: 'x', y1: 'lower', y2: 'upper', fill: band[0]?.name === undefined ? ink : colour, fillOpacity: 0.14 })),
      ...(area.length ? [Plot.areaY(area, { x: 'x', y: 'y', fill: ink, fillOpacity: 0.28 })] : []),
      ...(bars.length ? [Plot.rectY(bars, { x1: (d) => d.x - 0.42, x2: (d) => d.x + 0.42, y: 'y', fill: bars[0].name === undefined ? ink : colour, fillOpacity: (d) => (d.inside === false ? 0.25 : 0.85), tip: true }), Plot.ruleY([0])] : []),
      ...[false, true].map((dashed) => Plot.link(segments.filter((d) => Boolean(d.dashed) === dashed), { x1: 'x1', x2: 'x2', y1: 'y1', y2: 'y2', stroke: dashed ? 'currentColor' : ink, strokeOpacity: dashed ? 0.45 : 1, strokeWidth: dashed ? 1 : strokeWidth, ...(dashed ? { strokeDasharray: '4,4' } : {}) })),
      ...(points.length ? [Plot.dot(points, { x: 'x', y: 'y', r, fill: lines.length ? 'currentColor' : ink, fillOpacity: opacity * (lines.length ? 0.55 : 1), tip: true })] : []),
      ...names.map((name, index) => Plot.line(named ? lines.filter((d) => d.name === name) : lines, { x: 'x', y: 'y', stroke: colour, strokeWidth, strokeDasharray: DASHES[index % DASHES.length], tip: true })),
      ...(labels.length ? [Plot.text(labels, { x: 'x', y: 'y', text: 'text', className: 'figure-value', dy: 9, rotate: labels.length > 12 ? -90 : 0, textAnchor: labels.length > 12 ? 'end' : 'middle', fill: 'currentColor' })] : []),
    ],
    // The places of the leaves of a tree mean nothing.
    ...(segments.length && labels.length ? { xAxis: { axis: null, inset: 18 } } : {}),
    ...(heights.length ? { yAxis: ratioAxis([heights.reduce((a, b) => Math.min(a, b)) / 1.05, heights.reduce((a, b) => Math.max(a, b)) * 1.05]) } : {}),
    extra: named ? { color: { domain: groups, label: ' ' } } : {},
  };
}

export function table({ layers, xLabel, yLabel }) {
  const { lines = [], points = [], bars = [], segments = [], labels = [], groups = [], bands = [] } = layers;
  if (!lines.length && !points.length && !bars.length) return { columns: [{ key: 'text', label: '' }, { key: 'y1', label: yLabel }, { key: 'y2', label: yLabel }], rows: labels.length && !segments.length ? labels : segments };
  const rows = lines.length ? lines : bars.length ? bars : points;
  const limits = bands.length === 1 && rows === lines && groups.length < 2 ? new Map(bands[0].map((d) => [d.x, d])) : null;
  return {
    columns: [...(groups.length ? [{ key: 'name', label: '' }] : []), { key: 'x', label: xLabel }, { key: 'y', label: yLabel }, ...(limits ? [{ key: 'lower', label: '−' }, { key: 'upper', label: '+' }] : [])],
    rows: limits ? rows.map((row) => ({ ...row, lower: limits.get(row.x)?.lower, upper: limits.get(row.x)?.upper })) : rows,
  };
}
