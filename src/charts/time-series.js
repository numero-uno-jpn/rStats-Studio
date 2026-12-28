// Time series: the forecast with its intervals, the correlogram, the components of a decomposition and the errors by
// horizon, from the results of rStats.js. Colours come from PlotChart.
import { limitsOf } from '../services/limits.js';
import { textSize } from './figure-look.js';
import { namesWidth } from './chart-names.js';

/** data: { history: [{ x, y }], mean: [{ x, y }], intervals: [{ x, lower, upper, level }], labels: { x, y } } */
export function forecastSpec(Plot, context, { history, mean, intervals, labels }) {
  const last = history.at(-1);
  // The widest interval first, so that the narrower ones lie over it.
  const levels = [...new Set(intervals.map(({ level }) => level))].sort((a, b) => b - a);
  const colour = context.colors?.series?.[0] ?? 'currentColor';
  return {
    marginLeft: 64,
    marginBottom: 48,
    marginRight: 20,
    x: { label: labels.x },
    y: { label: labels.y, nice: true },
    marks: [
      ...levels.map((level) => Plot.areaY(intervals.filter((row) => row.level === level), { x: 'x', y1: 'lower', y2: 'upper', fill: colour, fillOpacity: 0.18 })),
      // A single step ahead has no area.
      ...(mean.length === 1 ? [Plot.ruleX(intervals, { x: 'x', y1: 'lower', y2: 'upper', stroke: colour })] : []),
      Plot.line(history, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth: 1.5 }),
      Plot.line(last ? [last, ...mean] : mean, { x: 'x', y: 'y', stroke: colour, strokeWidth: 1.8, strokeDasharray: '6,3' }),
      Plot.dot(mean, { x: 'x', y: 'y', fill: colour, r: 2.8 }),
      Plot.tip([...history, ...mean], Plot.pointerX({ x: 'x', y: 'y' })),
    ],
  };
}

/** Whole numbers from 1 to `last`, at most about ten of them. */
export function wholeTicks(last) {
  const step = [1, 2, 5, 10, 20, 50, 100].find((candidate) => last / candidate <= 10) ?? Math.ceil(last / 10);
  return step === 1 ? Array.from({ length: last }, (_, index) => index + 1) : Array.from({ length: Math.floor(last / step) }, (_, index) => (index + 1) * step);
}

/** data: { bars: [{ lag, value }], limit, labels: { x, y } } */
export function correlogramSpec(Plot, context, { bars, limit, labels }) {
  const values = [...bars.map(({ value }) => value), ...(Number.isFinite(limit) ? [limit, -limit] : []), 0];
  return {
    marginLeft: 52,
    marginBottom: 44,
    x: { label: labels.x, domain: [0.4, Math.max(1, ...bars.map(({ lag }) => lag)) + 0.6], ticks: wholeTicks(Math.max(1, ...bars.map(({ lag }) => lag))), tickFormat: String },
    y: { label: labels.y, domain: [Math.min(...values) * 1.1, Math.max(...values) * 1.1], nice: true },
    marks: [
      ...(Number.isFinite(limit) ? [Plot.ruleY([limit, -limit], { stroke: 'currentColor', strokeDasharray: '4,3', strokeOpacity: 0.7 })] : []),
      Plot.ruleY([0], { stroke: 'currentColor' }),
      Plot.ruleX(bars, { x: 'lag', y1: 0, y2: 'value', stroke: 'currentColor', strokeWidth: Math.max(1.5, Math.min(5, 160 / Math.max(1, bars.length))), tip: true }),
    ],
  };
}

/** Two to five round numbers within [low, high]. */
export function fewTicks(low, high) {
  const span = high - low;
  if (!(span > 0)) return [low];
  const size = 10 ** Math.floor(Math.log10(span));
  const step = [0.1, 0.2, 0.5, 1, 2, 5].map((digit) => digit * size).find((candidate) => Math.floor(high / candidate) - Math.ceil(low / candidate) + 1 <= 5);
  const first = Math.ceil(low / step);
  return Array.from({ length: Math.floor(high / step) - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)));
}

export const PANEL_HEIGHT = 104;
const FILLED = 0.76;

/**
 * The components one above the other over the same time axis, each with a scale of its own.
 * data: { panels: [{ name, values }], labels: { x }, format }
 */
export function decompositionSpec(Plot, context, { panels, labels, format = String }) {
  const drawn = panels.map(({ name, values }, index) => {
    const finite = values.filter(Number.isFinite);
    const [low, high] = finite.length ? limitsOf(finite) : [0, 1];
    const base = panels.length - 1 - index;
    const place = (value) => base + (high > low ? ((value - low) / (high - low)) * FILLED : FILLED / 2);
    return { name, base, points: values.map((value, i) => ({ x: i + 1, y: Number.isFinite(value) ? place(value) : NaN })), ticks: fewTicks(low, high).map((value) => ({ y: place(value), text: format(value).replace(/^-/, '−') })) };
  });
  const ticks = drawn.flatMap((panel) => panel.ticks);
  const marginLeft = Math.round(namesWidth(ticks.map(({ text }) => text), textSize(context))) + 18;
  return {
    marginTop: 8,
    marginLeft,
    marginBottom: 46,
    marginRight: 16,
    x: { label: labels.x },
    y: { axis: null, domain: [-0.04, panels.length] },
    marks: [
      Plot.ruleX(drawn, { x: 1, y1: 'base', y2: (d) => d.base + FILLED, stroke: 'currentColor' }),
      Plot.text(ticks, { y: 'y', text: 'text', className: 'figure-value', frameAnchor: 'left', textAnchor: 'end', dx: -8, fill: 'currentColor' }),
      Plot.text(ticks, { y: 'y', text: () => '–', frameAnchor: 'left', textAnchor: 'end', dx: 0, fill: 'currentColor' }),
      ...drawn.map(({ points }) => Plot.line(points, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth: 1.4 })),
      Plot.text(drawn, { y: (d) => d.base + FILLED + 0.13, text: 'name', className: 'figure-name', frameAnchor: 'left', textAnchor: 'start', dx: 4, fontWeight: 600, fill: 'currentColor' }),
    ],
  };
}

/** data: { rows: [{ horizon, value }], labels: { x, y } } */
export function errorByHorizonSpec(Plot, context, { rows, labels }) {
  return {
    marginLeft: 64,
    marginBottom: 46,
    x: { label: labels.x, domain: [0.5, Math.max(1, ...rows.map(({ horizon }) => horizon)) + 0.5], ticks: wholeTicks(Math.max(1, ...rows.map(({ horizon }) => horizon))), tickFormat: String },
    y: { label: labels.y, domain: [0, Math.max(1e-12, ...rows.map(({ value }) => value).filter(Number.isFinite)) * 1.08] },
    marks: [
      Plot.line(rows, { x: 'horizon', y: 'value', stroke: 'currentColor', strokeWidth: 1.6 }),
      Plot.dot(rows, { x: 'horizon', y: 'value', fill: 'currentColor', r: 3.5, tip: true }),
    ],
  };
}
