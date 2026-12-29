// The time each person was followed, one bar per person, with what happened when as marks on it.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { columnNames, namesOf, namesWidth, present, shownNumber } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';
import { DENSE_FROM } from '../dense-dots.js';
import { rowsNote } from '../rows-note.js';

export const EVENT_SHAPES = ['circle', 'triangle', 'diamond', 'square', 'star', 'cross'];

export async function data({ data, xVariable, groupVariable, labelVariable, columnVariables = [], options, t, resultLocale }) {
  if (!xVariable) throw new Error(t('chartNeedsNumericX'));
  const T = chartKindText(resultLocale);
  const names = namesOf(data, labelVariable);
  const numeric = (value) => present(value) && Number.isFinite(Number(value));
  const usable = data.map((row, index) => ({ row, name: names[index], at: index })).filter(({ row }) => numeric(row[xVariable.name]) && Number(row[xVariable.name]) >= 0 && (!groupVariable || present(row[groupVariable.name])));
  if (!usable.length) throw new Error(t('chartNeedsTwoObservations'));
  const groups = groupVariable ? groupLevels(groupVariable, usable.map(({ row }) => row)) : null;
  const events = columnNames(columnVariables);
  const people = usable.map(({ row, name, at }) => ({ __rowId: row.__rowId, name, at, time: Number(row[xVariable.name]), ...(groups ? { group: String(row[groupVariable.name]) } : {}), row }));
  people.sort((a, b) => (groups && options.swimmerSort === 'group' ? groups.indexOf(a.group) - groups.indexOf(b.group) : 0) || (options.swimmerSort === 'none' ? 0 : b.time - a.time) || a.at - b.at);
  const marks = people.flatMap((person, i) => columnVariables.flatMap((column, e) => (numeric(person.row[column.name]) ? [{ i, name: person.name, event: events[e], time: Number(person.row[column.name]) }] : [])));
  const late = marks.filter((mark) => mark.time > people[mark.i].time).length;
  return {
    layers: { people: people.map(({ row, ...person }) => ({ ...person, ...Object.fromEntries(columnVariables.map((column, e) => [`e${e}`, numeric(row[column.name]) ? Number(row[column.name]) : null])) })), marks, events, groups, headings: { name: T('text.name') } },
    groupField: groupVariable?.name, needsNumericX: true, xScaleValues: [0, ...people.map(({ time }) => time), ...marks.map(({ time }) => time)],
    height: 90 + people.length * Math.max(8, Math.min(22, 900 / people.length)), xLabel: xVariable.label || xVariable.name, yLabel: '', summary: [late ? T('text.afterEnd', { n: late }) : '', rowsNote(people.length, resultLocale)].filter(Boolean).join(' '),
  };
}

export function draw({ Plot, context, layers, o, r, opacity, ink, colourField }) {
  const { people, marks, events, groups } = layers;
  const width = people.length > DENSE_FROM ? 1 : o.swimmerWidth; // a gap between so many would only be stripes
  const every = Math.ceil((people.length * (o.fontSize + 2)) / Math.max(120, (context.height ?? 330) - 90));
  const shapes = events.length ? { symbol: { domain: events, range: EVENT_SHAPES.slice(0, events.length), legend: o.legend } } : {};
  return {
    marks: [
      Plot.rect(people, { rows: 'y', x1: 0, x2: 'time', y1: (_, i) => i - width / 2, y2: (_, i) => i + width / 2, ...(colourField ? { fill: 'group' } : { fill: ink }), fillOpacity: 0.55 * opacity, tip: true, title: (d) => [d.name, d.group, shownNumber(d.time), ...events.flatMap((event, e) => (d[`e${e}`] === null ? [] : [`${event}: ${shownNumber(d[`e${e}`])}`]))].filter(Boolean).join('\n') }),
      ...(marks.length ? [Plot.dot(marks, { x: 'time', y: 'i', symbol: 'event', r: r + 1.5, fill: 'currentColor', stroke: context.colors?.background || 'white', strokeWidth: 1 })] : []),
      Plot.ruleX([0]),
    ],
    yAxis: { type: 'linear', nice: false, reverse: true, domain: [-0.8, people.length - 0.2], ticks: people.map((_, i) => i).filter((i) => i % every === 0), tickFormat: (i) => people[i]?.name ?? '', tickSize: 0, label: null, grid: false },
    extra: { marginLeft: Math.round(namesWidth(people.map(({ name }) => name), o.fontSize, 200) + 18), ...shapes, ...(colourField ? { color: { domain: groups, legend: o.legend } } : {}) },
  };
}

export function table({ layers, groupField, xLabel }, groupLabel) {
  return { columns: [{ key: 'name', label: layers.headings.name }, ...(groupField ? [{ key: 'group', label: groupLabel }] : []), { key: 'time', label: xLabel }, ...layers.events.map((label, e) => ({ key: `e${e}`, label }))], rows: layers.people };
}
