// Two values of each row (before and after) joined by a line, one row per line.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { groupLevels } from '../chart-values.js';
import { namesOf } from '../chart-names.js';
import { limitsOf } from '../../services/limits.js';
import { rowsNote } from '../rows-note.js';

const present = (value) => value !== null && value !== undefined && value !== '';
export const DIRECTIONS = ['increase', 'decrease', 'same'];

export async function data({ data, xVariable, yVariable, groupVariable, labelVariable, options, t, resultLocale }) {
  if (!xVariable || !yVariable) throw new Error(t('chartNeedsX'));
  const T = chartKindText(resultLocale);
  const [before, after] = [xVariable, yVariable].map((column) => column.label || column.name);
  const names = namesOf(data, labelVariable);
  const usable = data.map((row, index) => ({ row, name: names[index], at: index }))
    .filter(({ row }) => [xVariable, yVariable].every(({ name }) => present(row[name]) && Number.isFinite(Number(row[name]))) && (!groupVariable || present(row[groupVariable.name])));
  if (!usable.length) throw new Error(t('chartNeedsTwoObservations'));
  const byGroup = groupVariable && options.dumbbellColour === 'group';
  const lines = usable.map(({ row, name, at }) => {
    const [from, to] = [Number(row[xVariable.name]), Number(row[yVariable.name])];
    // Without the noise of the decimal fractions (0.3 − 0.1).
    const difference = Number((to - from).toPrecision(12));
    const direction = T(`text.${difference > 0 ? 'increase' : difference < 0 ? 'decrease' : 'same'}`);
    return { __rowId: row.__rowId, name, at, from, to, difference, group: byGroup ? String(row[groupVariable.name]) : direction };
  });
  const sorts = {
    largest: (a, b) => b.difference - a.difference, smallest: (a, b) => a.difference - b.difference, before: (a, b) => a.from - b.from, after: (a, b) => a.to - b.to,
    label: (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }), none: (a, b) => a.at - b.at,
  };
  lines.sort((a, b) => sorts[options.dumbbellSort](a, b) || a.at - b.at);
  return {
    layers: { lines, groups: byGroup ? groupLevels(groupVariable, usable.map(({ row }) => row)) : DIRECTIONS.map((key) => T(`text.${key}`)), headings: { before, after, name: T('text.name'), difference: T('text.difference') } },
    groupField: '__colour', needsNumericX: true, xScaleValues: lines.flatMap(({ from, to }) => [from, to]), height: 110 + lines.length * 20,
    xLabel: T('text.beforeAfter', { before, after }), yLabel: '', summary: rowsNote(lines.length, resultLocale),
  };
}

export function draw({ Plot, context, layers, o, r, strokeWidth, opacity, ink, colourField }) {
  const { lines } = layers;
  const colour = (channel) => ({ [channel]: colourField ? 'group' : ink });
  const y = (_, index) => index;
  const number = (value) => String(Number(value.toPrecision(4))).replace('-', '−');
  const text = { fill: 'currentColor', fontSize: Math.max(9, o.fontSize - 1) };
  const [, longest] = limitsOf(lines.map(({ name }) => [...name].reduce((sum, letter) => sum + (letter.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0)));
  // With many lines, names are written at every second, fifth … one.
  const every = Math.ceil((lines.length * (o.fontSize + 3)) / Math.max(120, (context.height ?? 330) - 90));
  const size = Math.max(3, r + 1);
  const leftOf = (d) => Math.min(d.from, d.to);
  const rightOf = (d) => Math.max(d.from, d.to);
  return {
    marks: [
      Plot.ruleY(lines, { rows: 'y', y, x1: 'from', x2: 'to', ...colour('stroke'), strokeWidth: strokeWidth + 1, strokeOpacity: 0.6 * opacity }),
      Plot.dot(lines, { rows: 'y', y, x: 'from', r: size, fill: context.colors?.background || 'white', ...colour('stroke'), strokeWidth: 1.5, strokeOpacity: opacity }),
      Plot.dot(lines, { rows: 'y', y, x: 'to', r: size, ...colour('fill'), fillOpacity: opacity, title: (d) => `${d.name}\n${layers.headings.before}: ${number(d.from)}\n${layers.headings.after}: ${number(d.to)}\n${layers.headings.difference}: ${number(d.difference)}`, tip: true }),
      ...(o.dumbbellValues ? [
        Plot.text(lines, { y, x: leftOf, text: (d) => number(leftOf(d)), className: 'figure-value', textAnchor: 'end', dx: -size - 5, ...text }),
        Plot.text(lines, { y, x: rightOf, text: (d) => number(rightOf(d)), className: 'figure-value', textAnchor: 'start', dx: size + 5, ...text }),
      ] : []),
      ...(o.dumbbellDifference ? [Plot.text(lines, { y, x: (d) => (d.from + d.to) / 2, text: (d) => (d.difference > 0 ? '+' : '') + number(d.difference), className: 'figure-value', dy: -8, ...text })] : []),
    ],
    yAxis: { type: 'linear', nice: false, reverse: true, domain: [-0.7, lines.length - 0.3], ticks: lines.map((_, index) => index).filter((index) => index % every === 0), tickFormat: (at) => lines[at]?.name ?? '', label: null },
    extra: {
      marginLeft: Math.round(Math.min(240, 28 + longest * o.fontSize)), ...(o.dumbbellValues ? { insetLeft: 36, insetRight: 36 } : {}),
      ...(colourField ? { color: { domain: layers.groups, legend: o.legend } } : {}),
    },
  };
}

export function table({ layers }) {
  const { headings, lines } = layers;
  return { columns: [{ key: 'name', label: headings.name }, { key: 'from', label: headings.before }, { key: 'to', label: headings.after }, { key: 'difference', label: headings.difference }], rows: lines };
}
