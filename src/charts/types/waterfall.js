// The change of each row, sorted, one bar per row; the bars are classed by limits (by default the change rates of
// RECIST 1.1: +20 % and −30 %) or coloured by a group column.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { groupLevels } from '../chart-values.js';
import { namesOf } from '../chart-names.js';
import { limitsOf } from '../../services/limits.js';
import { rowsNote } from '../rows-note.js';

const present = (value) => value !== null && value !== undefined && value !== '';
export const CLASSES = ['progress', 'stable', 'response', 'complete'];

/** The class of a change. An increase exactly at the limit counts as one (RECIST: at least 20 %); a decrease
 * does by default (at least 30 %). */
export function classify(change, { waterfallUpper: upper, waterfallLower: lower, waterfallComplete: complete, waterfallBoundary: boundary }) {
  // 130 / 100 − 1 = 0.30000000000000004
  const value = Math.round(change * 1e9) / 1e9;
  const above = (limit) => !Number.isFinite(limit) || value > limit || (boundary === 'above' && value === limit);
  if (Number.isFinite(upper) && value >= upper) return 'progress';
  if (above(lower)) return 'stable';
  return above(complete) ? 'response' : 'complete';
}

export async function data({ data, xVariable, yVariable, groupVariable, labelVariable, options, t, resultLocale }) {
  if (!xVariable) throw new Error(t('chartNeedsNumericX'));
  const T = chartKindText(resultLocale);
  const names = namesOf(data, labelVariable);
  const usable = data.map((row, index) => ({ row, name: names[index], at: index }))
    .filter(({ row }) => [xVariable, yVariable].filter(Boolean).every(({ name }) => present(row[name]) && Number.isFinite(Number(row[name]))) && (!groupVariable || present(row[groupVariable.name])));
  const rate = Boolean(yVariable) && options.waterfallMeasure === 'ratio';
  const bars = usable.map(({ row, name, at }) => {
    const [before, after] = [Number(row[xVariable.name]), yVariable ? Number(row[yVariable.name]) : null];
    // From a value below zero, an increase is still one.
    const relative = after === before ? 0 : (after - before) / Math.abs(before);
    const change = after === null ? before : rate ? (before === 0 ? NaN : relative) : after - before;
    // The limits are rates (0.2 = 20 %), also where the differences are drawn.
    const verdict = T(`text.${classify(after === null ? before : relative, options)}`);
    return { __rowId: row.__rowId, name, at, change, shown: rate ? 100 * change : change, verdict, group: groupVariable ? String(row[groupVariable.name]) : verdict };
  }).filter(({ change }) => Number.isFinite(change));
  if (!bars.length) throw new Error(t('chartNeedsTwoObservations'));
  bars.sort((a, b) => (options.waterfallAscending ? a.change - b.change : b.change - a.change) || a.at - b.at);
  const left = usable.length - bars.length;
  const title = rate ? T('text.changeRate') : yVariable ? T('text.change') : xVariable.label || xVariable.name;
  return {
    layers: { bars, rate, limited: rate || !yVariable, groups: groupVariable ? groupLevels(groupVariable, usable.map(({ row }) => row)) : CLASSES.map((key) => T(`text.${key}`)), headings: { name: T('text.name'), change: title, verdict: T('text.class') } },
    groupField: '__colour', yScaleValues: bars.map(({ shown }) => shown), xLabel: '', yLabel: title,
    summary: [left ? T('text.zeroBefore', { n: left }) : '', rowsNote(bars.length, resultLocale)].filter(Boolean).join(' '),
  };
}

export function draw({ Plot, context, layers, o, opacity, ink, colourField }) {
  const { bars, rate, limited } = layers;
  const factor = rate ? 100 : 1;
  const number = (value) => `${value > 0 ? '+' : ''}${Number(value.toPrecision(3))}`.replace('-', '−') + (rate ? '%' : '');
  const limits = o.waterfallLines && limited ? [o.waterfallUpper, o.waterfallLower, o.waterfallComplete].filter(Number.isFinite).map((limit) => limit * factor) : [];
  const [low, high] = limitsOf([0], bars.map(({ shown }) => shown));
  // A limit far outside the data would press the bars together.
  const near = limits.filter((limit) => limit >= low - (high - low) * 0.5 && limit <= high + (high - low) * 0.5);
  const every = Math.ceil((bars.length * (o.fontSize + 2)) / Math.max(200, (context.width ?? 640) - 90));
  const inset = bars.length > 150 ? 0 : 0.08;
  const [, longest] = limitsOf(bars.map(({ name }) => [...name].reduce((sum, letter) => sum + (letter.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0)));
  const named = o.waterfallNames === 'axis';
  return {
    marks: [
      Plot.rect(bars, { rows: 'x', x1: (_, index) => index - 0.5 + inset, x2: (_, index) => index + 0.5 - inset, y1: 0, y2: 'shown', fill: colourField ? 'group' : ink, fillOpacity: opacity, tip: true, title: (d) => `${d.name}\n${number(d.shown)}\n${d.verdict}` }),
      Plot.ruleY(near, { stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.7 }),
      Plot.ruleY([0]),
      ...(o.waterfallNames === 'value' ? [1, -1].map((side) => Plot.text(bars, { filter: (d, index) => (d.shown < 0 ? -1 : 1) === side && index % every === 0, x: (_, index) => index, y: 'shown', dy: -9 * side, text: (d) => number(d.shown), className: 'figure-value', fill: 'currentColor' })) : []),
    ],
    xAxis: { type: 'linear', domain: [-0.7, bars.length - 0.3], grid: false, ...(named ? { ticks: bars.map((_, index) => index).filter((index) => index % every === 0), tickFormat: (index) => bars[index]?.name ?? '', tickRotate: -60, label: null } : { ticks: [], label: null }) },
    yAxis: { tickFormat: (value) => String(Number(value.toPrecision(6))).replace('-', '−') },
    extra: { ...(named ? { marginBottom: Math.round(Math.min(160, 30 + longest * o.fontSize * 0.87)) } : {}), ...(colourField ? { color: { domain: layers.groups, legend: o.legend } } : {}) },
  };
}

export function table({ layers }) {
  const { headings, bars } = layers;
  return { columns: [{ key: 'name', label: headings.name }, { key: 'shown', label: headings.change }, { key: 'verdict', label: headings.verdict }], rows: bars };
}
