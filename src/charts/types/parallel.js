// Several numeric columns side by side, one line per row.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { columnNames, present, shownNumber } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';

const MOST = 2000;

export async function data({ data, columnVariables = [], groupVariable, options, t, locale, resultLocale }) {
  if (columnVariables.length < 2) throw new Error(chartKindText(locale ?? resultLocale)('text.twoColumns'));
  const by = groupVariable?.name;
  let rows = data.filter((row) => columnVariables.every(({ name }) => present(row[name]) && Number.isFinite(Number(row[name]))) && (!by || present(row[by])));
  if (!rows.length) throw new Error(t('chartNeedsTwoObservations'));
  const groups = by ? groupLevels(groupVariable, rows) : null;
  const all = rows.length;
  // Evenly spread over the data; more lines than this only make a solid block.
  if (all > MOST) rows = Array.from({ length: MOST }, (_, i) => rows[Math.floor((i * all) / MOST)]);
  const values = columnVariables.map(({ name }) => rows.map((row) => Number(row[name])));
  const range = (list) => list.reduce(([a, b], v) => [Math.min(a, v), Math.max(b, v)], [Infinity, -Infinity]);
  const own = options.parallelRange === 'each';
  const ranges = values.map(range);
  const whole = range(ranges.flat());
  const names = columnNames(columnVariables);
  const axes = columnVariables.map((_, i) => ({ i, name: names[i], min: ranges[i][0], max: ranges[i][1] }));
  const place = (value, i) => (own ? (ranges[i][1] > ranges[i][0] ? (value - ranges[i][0]) / (ranges[i][1] - ranges[i][0]) : 0.5) : value);
  const points = rows.flatMap((row, line) => columnVariables.map((_, i) => ({ line, i, y: place(values[i][line], i), value: values[i][line], ...(by ? { group: String(row[by]) } : {}) })));
  return {
    layers: { points, axes, own, count: rows.length, groups, lines: rows.map((row, line) => ({ line: line + 1, ...(by ? { group: String(row[by]) } : {}), ...Object.fromEntries(values.map((list, i) => [`v${i}`, list[line]])) })) },
    groupField: by, yScaleValues: own ? [0, 1] : whole, xLabel: '', yLabel: '',
    summary: all > MOST ? chartKindText(resultLocale)('text.someLines', { shown: MOST, all }) : '',
  };
}

export function draw({ Plot, layers, o, strokeWidth, opacity, ink, colourField }) {
  const { points, axes, own, count, groups } = layers;
  const faint = Math.max(0.12, Math.min(0.8, 25 / Math.sqrt(count) / 5));
  return {
    marks: [
      Plot.ruleX(axes, { x: 'i', stroke: 'currentColor', strokeOpacity: 0.5 }),
      Plot.line(points, { x: 'i', y: 'y', z: 'line', ...(colourField ? { stroke: 'group' } : { stroke: ink }), strokeWidth, strokeOpacity: faint * opacity }),
      ...(own ? [
        Plot.text(axes, { x: 'i', y: 1, dy: -10, text: (d) => shownNumber(d.max), className: 'figure-value', fill: 'currentColor' }),
        Plot.text(axes, { x: 'i', y: 0, dy: 10, text: (d) => shownNumber(d.min), className: 'figure-value', fill: 'currentColor' }),
      ] : []),
    ],
    xAxis: { type: 'linear', domain: [-0.15, axes.length - 0.85], ticks: axes.map(({ i }) => i), tickFormat: (i) => axes[i]?.name ?? '', grid: false, label: null, tickSize: 0, tickPadding: own ? 24 : 10 },
    yAxis: own ? { axis: null, domain: [0, 1], nice: false } : {},
    extra: { marginTop: 56, marginBottom: 44, ...(own ? { grid: false, marginLeft: 30 } : {}), ...(colourField ? { color: { domain: groups, legend: o.legend } } : {}) },
  };
}

export function table({ layers, groupField }, groupLabel) {
  return { columns: [{ key: 'line', label: '#' }, ...(groupField ? [{ key: 'group', label: groupLabel }] : []), ...layers.axes.map(({ i, name }) => ({ key: `v${i}`, label: name }))], rows: layers.lines };
}
