// Estimates with their intervals, one per line (a forest of ratios, differences or shares), from a result. Not a type of
// the chart builder: the data are given by the figures of the analyses.
import { inLines } from '../axis-names.js';
import { shortened, textWidth } from '../chart-names.js';
import { svgMark } from '../svg-mark.js';
import { ratioAxis } from '../ratio-axis.js';

export async function data() { throw new Error('The estimates come from a result.'); }

/** layers: { rows: [{ name, estimate, lower, upper }], reference, log } */
/** The numbers above their marks, moved inwards where they would cross an axis or leave the chart. */
const textsAbove = (rows, fontSize) => svgMark(({ add, left, right, scales }) => {
  for (const { name, estimate, text } of rows) {
    if (!text) continue;
    const half = textWidth(text, fontSize) / 2;
    const x = Math.max(left + half + 4, Math.min(right - half, scales.x(estimate)));
    add('text', { 'data-text': 'value', x, y: scales.y(name) + (scales.y.bandwidth?.() ?? 0) / 2 - 13, dy: '0.35em', 'text-anchor': 'middle', 'font-size': fontSize, fill: 'currentColor' }, text);
  }
});

export function draw({ Plot, context, layers, r, strokeWidth, ink, o }) {
  const { rows, reference, log } = layers;
  const usable = rows.filter(({ estimate }) => Number.isFinite(estimate) && (!log || estimate > 0));
  const withInterval = usable.filter(({ lower, upper }) => Number.isFinite(lower) && Number.isFinite(upper) && (!log || lower > 0));
  // Ratios: the axis ends a little beyond the intervals (a "nice" log axis would run to the next power of ten).
  const ends = [reference, ...withInterval.flatMap(({ lower, upper }) => [lower, upper]), ...usable.map(({ estimate }) => estimate)].filter((value) => Number.isFinite(value) && value > 0);
  const [low, high] = [Math.min(...ends), Math.max(...ends)];
  const beyond = Math.max(1.1, (high / low) ** 0.08);
  // The numbers stand in a column on the right, as in an article; over their points where there is no room for it.
  const column = Math.max(0, ...usable.map(({ text }) => textWidth(text ?? '', o.fontSize)));
  // The names leave room for the axis and for the numbers: a long one takes two lines where the rows are high enough.
  const longest = Math.max(0, ...rows.map(({ name }) => textWidth(name, o.fontSize)));
  const marginLeft = Math.round(Math.min(280, 28 + longest, Math.max(90, context.width * 0.42)));
  const twoLines = ((context.height ?? 0) - 80) / rows.length >= 2.4 * o.fontSize;
  const nameOf = (name) => (twoLines ? inLines(name, o.fontSize, marginLeft - 20) : shortened(name, o.fontSize, marginLeft - 20));
  const beside = column > 0 && context.width - marginLeft - column > 240;
  return {
    marks: [
      ...(Number.isFinite(reference) ? [Plot.ruleX([reference], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.7 })] : []),
      Plot.ruleY(withInterval, { y: 'name', x1: 'lower', x2: 'upper', stroke: ink, strokeWidth: strokeWidth + 0.5 }),
      Plot.dot(usable, { y: 'name', x: 'estimate', fill: ink, r: r + 2, symbol: 'square', tip: true }),
      beside ? Plot.text(usable, { y: 'name', text: 'text', className: 'figure-value', frameAnchor: 'right', textAnchor: 'start', dx: 14, fill: 'currentColor' }) : textsAbove(usable, o.fontSize),
    ],
    xAxis: log && ends.length ? ratioAxis([low / beyond, high * beyond]) : { nice: true },
    extra: { marginLeft, ...(beside ? { marginRight: Math.round(column + 22) } : {}) },
    yAxis: { domain: rows.map(({ name }) => name), type: 'point', nice: false, label: null, padding: 0.6, ...(28 + longest > marginLeft + 1 ? { tickFormat: nameOf } : {}) },
  };
}

export function table({ layers, xLabel }) {
  return { columns: [{ key: 'name', label: '' }, { key: 'estimate', label: xLabel }, { key: 'lower', label: '−' }, { key: 'upper', label: '+' }], rows: layers.rows };
}
