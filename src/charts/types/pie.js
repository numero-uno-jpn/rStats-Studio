// The shares of categories (counts, or the sums of an amount) as a pie or a doughnut.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { namesWidth, present, shortened, shownNumber, textWidth } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';
import { legendMark, svgMark } from '../svg-mark.js';
import { readable } from '../theme-colors.js';

let d3;

/** The amounts of the categories: { name, n } in the order of the column; an amount below zero is an error. */
export function amountsBy(rows, variable, amount, message) {
  const usable = rows.filter((row) => present(row[variable.name]) && (!amount || (present(row[amount.name]) && Number.isFinite(Number(row[amount.name])))));
  const sums = new Map(groupLevels(variable, usable).map((name) => [name, 0]));
  for (const row of usable) {
    const n = amount ? Number(row[amount.name]) : 1;
    if (n < 0) throw new Error(message);
    sums.set(String(row[variable.name]), sums.get(String(row[variable.name])) + n);
  }
  return [...sums].map(([name, n]) => ({ name, n }));
}

export async function data({ data, xVariable, yVariable, options, t, locale, resultLocale }) {
  if (!xVariable) throw new Error(t('chartNeedsX'));
  d3 ??= await import('../d3-layouts.js');
  const T = chartKindText(resultLocale);
  let parts = amountsBy(data, xVariable, yVariable, chartKindText(locale ?? resultLocale)('text.notNegative')).filter(({ n }) => n > 0);
  const total = parts.reduce((sum, { n }) => sum + n, 0);
  if (!(total > 0)) throw new Error(t('chartNeedsTwoObservations'));
  const byAmount = [...parts].sort((a, b) => b.n - a.n);
  if (options.pieSort === 'value') parts = byAmount;
  if (parts.length > options.pieMost) {
    // More sectors than colours tell apart: the smallest ones become one.
    const kept = new Set(byAmount.slice(0, options.pieMost - 1));
    const rest = parts.filter((part) => !kept.has(part));
    parts = [...parts.filter((part) => kept.has(part)), { name: T('text.others', { n: rest.length }), n: rest.reduce((sum, { n }) => sum + n, 0) }];
  }
  parts = parts.map((part) => ({ ...part, group: part.name, percent: (100 * part.n) / total }));
  return {
    layers: { parts, total, groups: parts.map(({ name }) => name), headings: { n: yVariable ? yVariable.label || yVariable.name : T('text.count'), percent: '%' } },
    groupField: '__colour', xLabel: xVariable.label || xVariable.name, yLabel: '',
  };
}

export function draw({ Plot, context, layers, o, opacity, groupColour, colourField }) {
  const { parts, total, headings } = layers;
  const fs = o.fontSize;
  const value = { percent: (d) => `${d.percent.toFixed(1)}%`, value: (d) => shownNumber(d.n), both: (d) => `${shownNumber(d.n)} (${d.percent.toFixed(1)}%)`, none: () => '' }[o.pieValues];
  const lines = (d) => [...(o.pieNames ? [d.name] : []), value(d)].filter(Boolean);
  const background = context.colors?.background || 'white';
  const mark = svgMark(({ add, left, right, top, bottom }) => {
    const all = parts.map(lines);
    const outside = Math.min((right - left) * 0.28, namesWidth(all.flat(), fs) + 18);
    const radius = Math.max(40, Math.min((right - left) / 2 - outside, (bottom - top) / 2 - fs * 1.6));
    const [cx, cy] = [(left + right) / 2, (top + bottom) / 2];
    const sectors = d3.pie().sort(null).value(({ n }) => n)(parts);
    if (o.pieDirection === 'left') for (const s of sectors) [s.startAngle, s.endAngle] = [-s.endAngle, -s.startAngle];
    const inner = radius * o.pieHole;
    const shape = d3.arc().innerRadius(inner).outerRadius(radius);
    const labels = [];
    for (const [i, s] of sectors.entries()) {
      const colour = groupColour(s.data.group);
      add('path', { d: shape(s), transform: `translate(${cx},${cy})`, fill: colour, 'fill-opacity': opacity, stroke: background, 'stroke-width': 2, title: `${s.data.name}\n${headings.n}: ${shownNumber(s.data.n)}\n${s.data.percent.toFixed(1)}%` });
      if (!all[i].length) continue;
      const middle = (s.startAngle + s.endAngle) / 2;
      const at = (inner + radius) / 2 + (radius - inner) * 0.08;
      const [wide, tall] = [namesWidth(all[i], fs), all[i].length * fs * 1.2];
      const chord = 2 * at * Math.sin(Math.min(Math.PI, Math.abs(s.endAngle - s.startAngle)) / 2);
      const [x, y] = [Math.sin(middle), -Math.cos(middle)];
      if (Math.hypot(wide, tall) < Math.min(chord, (radius - inner) * 1.15)) labels.push({ inside: true, x: cx + x * at, y: cy + y * at, lines: all[i], fill: opacity > 0.6 ? readable(colour) : 'currentColor' });
      else labels.push({ x, y: cy + y * (radius + fs * 0.9), from: [cx + x * radius, cy + y * radius], side: x < 0 ? -1 : 1, lines: all[i], tall });
    }
    // Labels beside the pie, moved apart where they would meet.
    for (const side of [-1, 1]) {
      const column = labels.filter((l) => l.side === side).sort((a, b) => a.y - b.y);
      let from = top;
      for (const l of column) { l.y = Math.max(l.y, from + l.tall / 2); from = l.y + l.tall / 2 + 2; }
      let to = bottom + 6;
      for (const l of column.reverse()) { l.y = Math.min(l.y, to - l.tall / 2); to = l.y - l.tall / 2 - 2; }
    }
    for (const l of labels) {
      const reach = l.inside ? 0 : Math.max(12, Math.sqrt(Math.max(0, (radius + 14) ** 2 - (l.y - cy) ** 2)));
      const x = l.inside ? l.x : cx + l.side * reach;
      if (!l.inside) add('path', { d: `M${l.from}L${x - l.side * 2},${l.y}`, fill: 'none', stroke: 'currentColor', 'stroke-opacity': 0.5 });
      const room = l.side === 1 ? right - x : x - left;
      l.lines.forEach((text, i) => add('text', { 'data-text': layers.groups.includes(text) ? 'name' : 'value', x: x + (l.side ?? 0) * 2, y: l.y + (i - (l.lines.length - 1) / 2) * fs * 1.2, dy: '0.35em', 'text-anchor': l.inside ? 'middle' : l.side === 1 ? 'start' : 'end', fill: l.fill ?? 'currentColor', 'font-size': fs }, l.inside ? text : shortened(text, fs, room)));
    }
    if (o.pieHole >= 0.35) add('text', { 'data-text': 'value', x: cx, y: cy, dy: '0.35em', 'text-anchor': 'middle', fill: 'currentColor', 'font-size': fs * 1.4, 'font-weight': 700 }, shownNumber(total));
  });
  return { marks: [mark, legendMark(Plot)], xAxis: { axis: null }, yAxis: { axis: null }, extra: { grid: false, marginLeft: 12, marginRight: 12, marginTop: 24, marginBottom: 24, ...(colourField ? { color: { domain: layers.groups, legend: o.legend && !o.pieNames } } : {}) } };
}

export function table({ layers, xLabel }) {
  return { columns: [{ key: 'name', label: xLabel }, { key: 'n', label: layers.headings.n }, { key: 'percent', label: '%' }], rows: layers.parts };
}
