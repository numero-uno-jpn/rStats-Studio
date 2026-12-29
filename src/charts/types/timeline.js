// Lines over dates or times: several numeric columns (or the groups of a column), with an optional trend. The trend lines
// are from rStats.js (lm, lowess, mean); dates are read as in the data operations (services/transforms/dates.js).
import { loadRStats, loadRStatsArea } from '../../services/rstats.js';
import { columnFormat, readDate } from '../../services/transforms/dates.js';
import { chartKindText } from '../../i18n/chart-kinds.js';
import { columnNames, present, textWidth } from '../chart-names.js';
import { groupLevels, shaped } from '../chart-values.js';

const DAY = 86400000;
const MANY_POINTS = 60;

/** The trend of one series. @param points [{ x (ms), y }] in order, without gaps @returns [{ x, y }] */
export async function trendOf(points, { timeTrend: kind, timeTrendLog: log, timeSmooth: f, timeWindow: size }) {
  if (kind === 'moving') {
    const { mean } = (await loadRStats()).core;
    return points.slice(size - 1).map(({ x }, i) => ({ x, y: mean(points.slice(i, i + size).map(({ y }) => y)) }));
  }
  const used = log ? points.filter(({ y }) => y > 0) : points;
  const start = used[0]?.x ?? 0;
  const days = used.map(({ x }) => (x - start) / DAY);
  if (new Set(days).size < (kind === 'linear' ? 2 : 3)) return [];
  const y = used.map((point) => (log ? Math.log(point.y) : point.y));
  const back = (value) => (log ? Math.exp(value) : value);
  if (kind === 'smooth') {
    const curve = (await loadRStats()).core.lowess(days, y, { f });
    return curve.x.map((x, i) => ({ x: start + x * DAY, y: back(curve.y[i]) }));
  }
  // Days scaled to 0–1: their squares would otherwise be too large beside the days themselves.
  const last = days.at(-1);
  const { lm } = await loadRStatsArea('tests');
  const { coefficients } = lm(kind === 'linear' ? days.map((d) => d / last) : days.map((d) => [d / last, (d / last) ** 2]), y);
  return Array.from({ length: 81 }, (_, i) => i / 80).map((at) => ({ x: start + at * last * DAY, y: back(coefficients.reduce((sum, b, power) => sum + b * at ** power, 0)) }));
}

export async function data({ data, xVariable, groupVariable, columnVariables = [], options, t, locale, resultLocale }) {
  const say = chartKindText(locale ?? resultLocale);
  if (!xVariable || !columnVariables.length) throw new Error(say('text.chooseValues'));
  const written = columnFormat(data.map((row) => row[xVariable.name]), options.timeFormat);
  const read = data.map((row) => ({ row, at: present(row[xVariable.name]) ? readDate(row[xVariable.name], written.format) : null }));
  // Times without a date cannot stand on the axis of the dates.
  const timesOnly = !read.some(({ at }) => at && !at.time);
  const dated = read.filter(({ at }) => at && at.time === timesOnly);
  if (!dated.length) throw new Error(say('text.noDates'));
  const unread = read.filter(({ row, at }) => present(row[xVariable.name]) && !(at && at.time === timesOnly)).length;
  const by = groupVariable?.name;
  const rows = by ? dated.filter(({ row }) => present(row[by])) : dated;
  const levels = by ? groupLevels(groupVariable, rows.map(({ row }) => row)) : [null];
  const { core } = await loadRStats();
  const together = { mean: core.mean, median: core.median, sum: (values) => values.reduce((sum, value) => sum + value, 0) }[options.timeRepeat];
  const names = [];
  const points = [];
  const trends = [];
  let repeated = 0;
  const columnName = columnNames(columnVariables);
  for (const [i, variable] of columnVariables.entries()) {
    for (const level of levels) {
      const name = columnName[i];
      const group = level === null ? name : columnVariables.length > 1 ? `${name}: ${level}` : String(level);
      const byTime = new Map();
      for (const { row, at } of rows) {
        if (level !== null && String(row[by]) !== String(level)) continue;
        if (!byTime.has(at.ms)) byTime.set(at.ms, []);
        const value = row[variable.name];
        if (present(value) && Number.isFinite(Number(value))) byTime.get(at.ms).push(Number(value));
      }
      const series = [...byTime].sort(([a], [b]) => a - b).map(([x, values]) => {
        if (values.length > 1) repeated += 1;
        return { x, y: values.length > 1 ? together(values) : values[0] ?? null, n: values.length, group };
      });
      const measured = series.filter(({ y }) => y !== null);
      if (!measured.length) continue;
      names.push(group);
      for (const point of options.timeGaps ? series : measured) points.push(point);
      if (options.timeTrend !== 'none') trends.push(...(await trendOf(measured, options)).map((point) => ({ ...point, group })));
    }
  }
  if (!names.length) throw new Error(t('chartNeedsTwoObservations'));
  const only = names.length === 1 && columnVariables.length === 1 && !by;
  return {
    layers: { points, trends, groups: names, timesOnly, locale: resultLocale, only, most: Math.max(...names.map((name) => points.filter(({ group }) => group === name).length)) },
    groupField: 'group', yScaleValues: points.map(({ y }) => y).filter((y) => y !== null),
    xLabel: xVariable.label || xVariable.name, yLabel: columnVariables.length === 1 ? columnVariables[0].label || columnVariables[0].name : '',
    summary: [unread && say('text.unreadDates', { n: unread }), written.assumed && say('text.dayFirst'), repeated && say(`text.repeated.${options.timeRepeat}`, { n: repeated })].filter(Boolean).join(' '),
  };
}

/** The width the time axis has on the screen: that of the chart without its margins and a legend on the right. */
export const axisRoom = (context, o, beside) => ({ width: (context?.width ?? Infinity) - 90 - (beside && o.legend && o.legendPosition === 'right' ? 160 : 0), fontSize: o.fontSize });

/**
 * The labels of the time axis: the time, day, month or year, and below it what changed (the day or the year). Where the
 * labels would run into each other, every second (third, …) one is left (`room`: axisRoom; `span`: the axis's length in ms, if more than the ticks').
 */
export function timeTicks(locale, timesOnly, { width = Infinity, fontSize = 12, span = 0 } = {}) {
  const form = (options) => { const f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }); return (date) => f.format(date); };
  const time = form({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const day = form({ month: 'short', day: 'numeric' });
  const month = form({ month: 'short' });
  const year = form({ year: 'numeric' });
  const text = (value, previous, all) => {
    const [date, before] = [new Date(value), previous === null ? null : new Date(previous)];
    if (timesOnly) return time(date);
    const some = (test) => all.some((other) => test(new Date(other)));
    const newYear = !before || before.getUTCFullYear() !== date.getUTCFullYear();
    if (some((d) => d.getUTCHours() || d.getUTCMinutes())) return `${time(date)}${!before || day(before) !== day(date) ? `\n${day(date)}` : ''}`;
    if (some((d) => d.getUTCDate() !== 1)) return `${day(date)}${newYear ? `\n${year(date)}` : ''}`;
    if (some((d) => d.getUTCMonth())) return `${month(date)}${newYear ? `\n${year(date)}` : ''}`;
    return year(date);
  };
  const labels = (all) => {
    const perMs = width / Math.max(span, Number(all.at(-1)) - Number(all[0]), 1);
    for (let step = 1; ; step += 1) {
      const shown = all.map((value, i) => (i % step ? '' : text(value, i ? all[i - step] : null, all)));
      const wide = shown.map((label) => Math.max(...label.split('\n').map((line) => textWidth(line, fontSize))));
      if (step >= all.length || all.every((value, i) => i % step || !i || (Number(value) - Number(all[i - step])) * perMs >= (wide[i] + wide[i - step]) / 2 + 6)) return shown;
    }
  };
  let made = null;
  return (value, index, all) => {
    if (made?.all !== all) made = { all, labels: labels(Array.from(all)) };
    return made.labels[index];
  };
}

const fullDate = (locale, timesOnly, withTime) => {
  const f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...(timesOnly ? { timeStyle: 'short' } : { dateStyle: 'medium', ...(withTime ? { timeStyle: 'short' } : {}) }) });
  return (value) => f.format(new Date(value));
};

export function draw({ Plot, within, context, data, layers, o, r, strokeWidth, opacity, ink, colourField }) {
  const { points, trends, groups, timesOnly, locale, only, most } = layers;
  const stroke = colourField && !only ? { stroke: 'group' } : { stroke: ink };
  const shapes = o.shapeByGroup && !only ? 'group' : null;
  const dots = o.timePoints === 'show' || (o.timePoints === 'auto' && most <= MANY_POINTS);
  const shown = points.filter(({ y }) => y !== null);
  const date = fullDate(locale, timesOnly, points.some(({ x }) => x % DAY));
  // The measured line stands back where a trend is drawn over it.
  const faint = trends.length ? 0.45 : 1;
  return {
    marks: [
      Plot.line(points, { x: 'x', y: 'y', z: 'group', ...stroke, strokeWidth, strokeOpacity: opacity * faint }),
      ...(dots ? [Plot.dot(shown, shaped({ x: 'x', y: 'y', r, fillOpacity: opacity * faint, fill: stroke.stroke }, o.pointShape, shapes))] : []),
      Plot.line(trends, { x: 'x', y: 'y', z: 'group', ...stroke, strokeWidth: strokeWidth + 1, strokeDasharray: '6,4' }),
      Plot.tip(shown.filter(({ y }) => within.y(y)), Plot.pointer({ x: 'x', y: 'y', title: (d) => `${only ? '' : `${d.group}\n`}${date(d.x)}\n${data.yLabel || ''}${data.yLabel ? ': ' : ''}${Number(d.y.toPrecision(6))}` })),
    ],
    xAxis: { type: 'utc', nice: true, tickFormat: timeTicks(locale, timesOnly, axisRoom(context, o, colourField && !only)) },
    extra: {
      marginBottom: 60,
      ...(colourField ? { color: { domain: groups, legend: o.legend && !only } } : {}),
      ...(shapes && dots ? { symbol: { domain: groups, legend: o.legend } } : {}),
    },
  };
}

export function table({ layers, xLabel, yLabel }) {
  const { points, timesOnly, locale, only } = layers;
  const date = fullDate(locale, timesOnly, points.some(({ x }) => x % DAY));
  const T = chartKindText(locale);
  return {
    columns: [{ key: 'x', label: xLabel, format: date }, ...(only ? [] : [{ key: 'group', label: T('text.series') }]), { key: 'y', label: yLabel || T('text.value') }, { key: 'n', label: 'n' }],
    rows: points,
  };
}
