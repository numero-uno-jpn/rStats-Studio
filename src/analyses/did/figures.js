import { estimateText } from '../contingency/figures.js';
import { madeColumn } from '../figures-shared.js';

/** The means of the two groups over time, and the difference at each time against the last one before the start. */
export function figures({ result }, { T, W }) {
  const { confLevel, events, levels, outcome, points, start, time, times } = result.did;
  const rows = points.map(([at, value, group]) => ({ __time: times[at], __value: value, __group: levels[group] }));
  const usable = events?.rows.filter(({ none }) => !none).map((row) => ({ ...row, name: row.time, text: estimateText(row) })) ?? [];
  return [
    {
      id: 'courses', label: T('courses'), kind: 'summary', rows, xCategorical: true,
      x: madeColumn('__time', time, { type: 'text', role: 'ordinal', levels: times }), y: madeColumn('__value', outcome),
      group: madeColumn('__group', T('group'), { type: 'text', role: 'nominal', levels }),
      options: { summaryElement: 'line', ciLevel: String(confLevel) }, note: T('coursesNote', { start }), noteFor: ({ summaryInterval }) => T(['ci', 'se'].includes(summaryInterval) ? 'coursesNote' : 'coursesStart', { start }),
    },
    ...(usable.length ? [{
      id: 'eventStudy', label: T('eventStudy'), kind: 'estimates', height: Math.max(220, 90 + 40 * usable.length), options: {}, note: T('eventStudyNote', { base: events.base, start }),
      payload: { layers: { rows: usable, reference: 0, log: false }, xLabel: `${W('did')} (${W('ci', { level: Number((100 * confLevel).toFixed(4)) })})`, bareLabels: { xLabel: W('did') }, yLabel: '', numeric: true },
    }] : []),
  ];
}
