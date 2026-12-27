// Meta-analysis: the study/pooled-estimate forest plot and the funnel plot, from rStats.js
// /plot forest and funnel data (result.forestData, result.funnelData). Colours come from PlotChart.
import { textSize } from './figure-look.js';
import { namesWidth, shortened, textWidth } from './chart-names.js';
import { ratioAxis } from './ratio-axis.js';
import { nameLabels } from './svg-mark.js';


/**
 * The studies from the top with their names, numbers and weights; the pooled results below them (diamonds, the
 * prediction interval a line).
 * data: { studies: [{ y, estimate, lower, upper, weight, label, estimateLabel, text, weightText }],
 *         pooled: [{ y, estimate, lower, upper, type, typeLabel, text }], diamonds: [{ x, y, group }],
 *         exponentiate: boolean, labels: { x, estimate, weight } }
 */
export function metaAnalysisForestSpec(Plot, context, { studies, pooled, diamonds = [], exponentiate, labels }) {
  const size = textSize(context);
  const rows = [...studies.map((row) => ({ ...row, name: row.label })), ...pooled.map((row) => ({ ...row, name: row.typeLabel }))];
  const widest = (texts) => namesWidth(texts.filter(Boolean), size);
  const marginLeft = Math.round(namesWidth(rows.map(({ name }) => name ?? ''), size, context.width * 0.36)) + 16;
  const numbers = widest([labels.estimate, ...rows.map(({ text }) => text)]);
  const weights = widest([labels.weight, ...studies.map(({ weightText }) => weightText)]);
  // Without room for the columns only the names stay; the numbers are in the chart's table.
  const wide = numbers > 0 && context.width - marginLeft - numbers - weights > 180;
  const marginRight = wide ? Math.round(numbers + weights + 44) : 24;
  const ends = rows.flatMap(({ lower, upper, estimate }) => [lower, upper, estimate]).filter((value) => Number.isFinite(value) && (!exponentiate || value > 0));
  const heaviest = Math.max(0, ...studies.map(({ weight }) => weight ?? 0));
  const left = { y: 'y', frameAnchor: 'left', textAnchor: 'start', fill: 'currentColor' };
  const right = { y: 'y', frameAnchor: 'right', textAnchor: 'end', fill: 'currentColor' };
  const heading = (text, dx) => Plot.text([text], { text: (d) => d, frameAnchor: 'top-right', textAnchor: 'end', dx, dy: -20, fontWeight: 600, fill: 'currentColor' });
  return {
    // The headings stand below the "…" menu.
    marginTop: 60,
    marginLeft,
    marginRight,
    marginBottom: 50,
    x: { label: labels.x, ...(exponentiate ? ratioAxis([Math.min(1, ...ends) / 1.08, Math.max(1, ...ends) * 1.08]) : { nice: true }) },
    y: { axis: null, domain: [Math.min(0, ...pooled.map((d) => d.y)) - 0.7, Math.max(1, ...studies.map((d) => d.y)) + 0.6] },
    marks: [
      Plot.ruleX([exponentiate ? 1 : 0], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.65 }),
      Plot.ruleY(studies, { y: 'y', x1: 'lower', x2: 'upper', stroke: 'currentColor', strokeWidth: 1.3 }),
      Plot.ruleY(pooled.filter(({ type }) => type === 'prediction'), { y: 'y', x1: 'lower', x2: 'upper', stroke: 'currentColor', strokeWidth: 3 }),
      Plot.dot(studies.map((row) => ({ ...row, size: row.weight > 0 && heaviest > 0 ? 2.5 + 4.5 * Math.sqrt(row.weight / heaviest) : 4 })), { x: 'estimate', y: 'y', fill: 'currentColor', symbol: 'square', r: { value: 'size', scale: null }, title: (d) => d.label + ': ' + d.estimateLabel, tip: true }),
      Plot.line(diamonds, { x: 'x', y: 'y', z: 'group', stroke: 'currentColor', fill: 'currentColor' }),
      Plot.text(rows, { ...left, dx: 4 - marginLeft, text: (d) => shortened(d.name ?? '', size, marginLeft - 8), title: 'name', className: 'figure-name' }),
      ...(wide ? [
        Plot.text(rows, { ...right, dx: numbers + 16, text: 'text', className: 'figure-value' }),
        Plot.text(studies, { ...right, dx: marginRight - 8, text: 'weightText', className: 'figure-value' }),
        heading(labels.estimate, numbers + 16),
        heading(labels.weight, marginRight - 8),
      ] : []),
    ],
  };
}

/** data: { region: [{ xmin, xmax, y }], reference: number, points: [{ x, y }], labels: { x, y, study } } */
export function metaAnalysisFunnelSpec(Plot, context, { region, reference, points, labels }) {
  return {
    marginLeft: 58,
    marginBottom: 48,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y, reverse: true },
    marks: [
      Plot.line(region, { x: 'xmin', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45 }),
      Plot.line(region, { x: 'xmax', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45 }),
      Plot.ruleX([reference], { stroke: 'currentColor', strokeDasharray: '4,4' }),
      Plot.dot(points, { x: 'x', y: 'y', stroke: 'currentColor', title: (d, i) => labels.study + ' ' + (i + 1), r: 4, tip: true }),
    ],
  };
}

/** How much each study adds to the heterogeneity (x) and to the result (y), with their names where there is room. data: { points: [{ x, y, label }], labels: { x, y } } */
export function baujatSpec(Plot, context, { points, labels }) {
  const named = [...points].sort((a, b) => b.x + b.y - a.x - a.y).map(({ x, y, label }) => ({ x, y, name: String(label), r: 4 }));
  return {
    marginTop: 26,
    marginLeft: 64,
    marginBottom: 48,
    marginRight: 24,
    x: { label: labels.x, nice: true, zero: true, insetRight: 20 },
    y: { label: labels.y, nice: true, zero: true },
    marks: [
      Plot.dot(points, { x: 'x', y: 'y', fill: 'currentColor', r: 4, title: 'label', tip: true }),
      nameLabels(named, { fontSize: textSize(context), background: context.colors?.background }),
    ],
  };
}
