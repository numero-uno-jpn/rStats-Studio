// Estimates with their intervals, one per line (a forest of ratios, differences or shares), from a result. Not a type of
// the chart builder: the data are given by the figures of the analyses.
import { isNarrow, ratioText } from '../coxph-forest.js';

export async function data() { throw new Error('The estimates come from a result.'); }

/** layers: { rows: [{ name, estimate, lower, upper }], reference, log } */
export function draw({ Plot, layers, r, strokeWidth, ink, o }) {
  const { rows, reference, log } = layers;
  const usable = rows.filter(({ estimate }) => Number.isFinite(estimate) && (!log || estimate > 0));
  const withInterval = usable.filter(({ lower, upper }) => Number.isFinite(lower) && Number.isFinite(upper) && (!log || lower > 0));
  // Ratios: the axis ends a little beyond the intervals (a "nice" log axis would run to the next power of ten).
  const ends = [reference, ...withInterval.flatMap(({ lower, upper }) => [lower, upper]), ...usable.map(({ estimate }) => estimate)].filter((value) => Number.isFinite(value) && value > 0);
  const [low, high] = [Math.min(...ends), Math.max(...ends)];
  const beyond = Math.max(1.1, (high / low) ** 0.08);
  const longest = Math.max(0, ...rows.map(({ name }) => [...name].reduce((sum, letter) => sum + (letter.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0)));
  return {
    marks: [
      ...(log && isNarrow(usable) ? [Plot.axisX({ text: ratioText })] : []),
      ...(Number.isFinite(reference) ? [Plot.ruleX([reference], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.7 })] : []),
      Plot.ruleY(withInterval, { y: 'name', x1: 'lower', x2: 'upper', stroke: ink, strokeWidth: strokeWidth + 0.5 }),
      Plot.dot(usable, { y: 'name', x: 'estimate', fill: ink, r: r + 2, symbol: 'square', tip: true }),
      Plot.text(usable, { y: 'name', x: 'estimate', text: 'text', dy: -13, fill: 'currentColor' }),
    ],
    xAxis: log ? { type: 'log', tickFormat: '~g', nice: false, ...(ends.length ? { domain: [low / beyond, high * beyond] } : {}) } : { nice: true },
    extra: { marginLeft: Math.round(Math.min(280, 28 + longest * o.fontSize)) },
    yAxis: { domain: rows.map(({ name }) => name), type: 'point', nice: false, label: null, padding: 0.6 },
  };
}

export function table({ layers, xLabel }) {
  return { columns: [{ key: 'name', label: '' }, { key: 'estimate', label: xLabel }, { key: 'lower', label: '−' }, { key: 'upper', label: '+' }], rows: layers.rows };
}
