// How many rows fall in each day, week, month, quarter or year: a histogram of dates, such as the curve of an outbreak.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { columnFormat, readDate } from '../../services/transforms/dates.js';
import { present, shownNumber } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';
import { axisRoom, timeTicks } from './timeline.js';
import { limitsOf } from '../../services/limits.js';

const DAY = 86400000;
export const DATE_UNITS = ['day', 'week', 'month', 'quarter', 'year'];
const MOST_BARS = 60;

/** The start of the unit a moment is in, or of the one `step` units later. Weeks start on Monday. */
export function unitStart(ms, unit, step = 0) {
  const date = new Date(ms);
  const [year, month] = [date.getUTCFullYear(), date.getUTCMonth()];
  const from = (y, m) => { const start = new Date(0); start.setUTCFullYear(y, m, 1); return start.getTime(); };
  if (unit === 'year') return from(year + step, 0);
  if (unit === 'quarter') return from(year, Math.floor(month / 3) * 3 + step * 3);
  if (unit === 'month') return from(year, month + step);
  const day = Math.floor(ms / DAY) * DAY;
  return unit === 'week' ? day - ((date.getUTCDay() + 6) % 7) * DAY + step * 7 * DAY : day + step * DAY;
}

/** The smallest unit that needs at most 60 bars from the first to the last day. */
export const unitFor = (first, last) => DATE_UNITS.find((unit) => (last - first) / DAY / { day: 1, week: 7, month: 30.4, quarter: 91.3, year: 365.25 }[unit] < MOST_BARS) ?? 'year';

export async function data({ data, xVariable, yVariable, groupVariable, options, t, locale, resultLocale }) {
  const say = chartKindText(locale ?? resultLocale);
  if (!xVariable) throw new Error(t('chartNeedsX'));
  const written = columnFormat(data.map((row) => row[xVariable.name]), options.timeFormat);
  const read = data.filter((row) => present(row[xVariable.name])).map((row) => ({ row, at: readDate(row[xVariable.name], written.format) }));
  const dated = read.filter(({ at }) => at && !at.time);
  if (!dated.length) throw new Error(say('text.noDates'));
  const amount = yVariable && yVariable.id !== xVariable.id ? yVariable : null;
  const by = groupVariable?.name;
  const rows = dated.filter(({ row }) => (!by || present(row[by])) && (!amount || (present(row[amount.name]) && Number.isFinite(Number(row[amount.name])))));
  if (!rows.length) throw new Error(t('chartNeedsTwoObservations'));
  if (amount && rows.some(({ row }) => Number(row[amount.name]) < 0)) throw new Error(say('text.notNegative'));
  const groups = by ? groupLevels(groupVariable, rows.map(({ row }) => row)) : null;
  const [first, last] = rows.reduce(([a, b], { at }) => [Math.min(a, at.ms), Math.max(b, at.ms)], [Infinity, -Infinity]);
  const unit = options.dateUnit === 'auto' ? unitFor(first, last) : options.dateUnit;
  const counts = new Map();
  for (const { row, at } of rows) {
    const key = JSON.stringify([unitStart(at.ms, unit), by ? String(row[by]) : '']);
    counts.set(key, (counts.get(key) ?? 0) + (amount ? Number(row[amount.name]) : 1));
  }
  const bars = [...counts].map(([key, y]) => { const [from, group] = JSON.parse(key); return { from, to: unitStart(from, unit, 1), y, ...(by ? { group } : {}) }; })
    .sort((a, b) => a.from - b.from || (groups ? groups.indexOf(a.group) - groups.indexOf(b.group) : 0));
  const totals = new Map();
  for (const { from, y } of bars) totals.set(from, (totals.get(from) ?? 0) + y);
  const T = chartKindText(resultLocale);
  return {
    layers: { bars, groups, unit, locale: resultLocale }, groupField: by, yScaleValues: [0, ...totals.values()],
    xLabel: `${xVariable.label || xVariable.name} (${T(`dateUnit.${unit}`)})`, yLabel: amount ? amount.label || amount.name : T('text.count'),
    summary: [read.length > dated.length && say('text.unreadDates', { n: read.length - dated.length }), written.assumed && say('text.dayFirst')].filter(Boolean).join(' '),
  };
}

const rangeText = ({ from, to }, unit, locale) => {
  const f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', dateStyle: 'medium' });
  return unit === 'day' ? f.format(from) : `${f.format(from)} – ${f.format(to - DAY)}`;
};

export function draw({ Plot, context, layers, o, opacity, ink, colourField }) {
  const { bars, groups, unit, locale } = layers;
  return {
    marks: [
      Plot.rectY(bars, Plot.stackY({ x1: 'from', x2: 'to', y: 'y', z: 'group', ...(colourField ? { fill: 'group', order: groups } : { fill: ink }), fillOpacity: opacity, insetLeft: 0.5, insetRight: 0.5,
        // A line between the parts of a stack.
        ...(colourField ? { stroke: context.colors?.background || 'white', strokeWidth: 0.7 } : {}),
        title: (d) => `${rangeText(d, unit, locale)}\n${d.group ? `${d.group}: ` : ''}${shownNumber(d.y)}`, tip: true })),
      Plot.ruleY([0]),
    ],
    xAxis: { type: 'utc', tickFormat: timeTicks(locale, false, { ...axisRoom(context, o, colourField), span: limitsOf(bars.map(({ to }) => to))[1] - limitsOf(bars.map(({ from }) => from))[0] }) },
    extra: { marginBottom: 60, marginRight: 32, ...(colourField ? { color: { domain: groups, legend: o.legend } } : {}) },
  };
}

export function table({ layers, xLabel, yLabel }, groupLabel) {
  const { bars, groups, unit, locale } = layers;
  return { columns: [{ key: 'from', label: xLabel, format: (_, row) => rangeText(row, unit, locale) }, ...(groups ? [{ key: 'group', label: groupLabel }] : []), { key: 'y', label: yLabel }], rows: bars };
}
