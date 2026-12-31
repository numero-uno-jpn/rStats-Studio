// The table and the figure of the subgroups of a model (subgroups.js). `ratio`: the name of the ratio in the language of the table.
import { createResultFormatter } from '../services/result-table.js';
import { estimateText } from './contingency/figures.js';
import { nameOfColumn, ratioUnit } from './table-shared.js';

/** What the ratios of the subgroups compare: "Treatment: B compared with A", or per unit of a numeric column. */
function contrastText(record, T, ratio) {
  const { exposureId, contrast } = record.result.subgroups;
  const name = nameOfColumn(record, exposureId);
  return contrast ? T('subgroupContrast', { name, ratio, ...contrast }) : T('subgroupPerUnit', { name, ratio });
}

/** `notes`: what else is to be said below the table, by the model. */
export function subgroupTable(record, { T, t, level, ratio, notes = [] }) {
  const { rows, tests, robust } = record.result.subgroups;
  const tested = tests.some(({ p }) => Number.isFinite(p));
  const counted = rows.some(({ events }) => events !== undefined);
  const line = (row, name) => ({ name, n: row.n, events: row.events, ratio: row.ratio, limits: [row.lower, row.upper], p: '', ratioUnit: ratioUnit(row.ratio, row.stdError) });
  return {
    id: 'subgroups',
    title: T('subgroups', { name: nameOfColumn(record, record.result.subgroups.exposureId), ratio }),
    columns: [
      { key: 'name', label: T('subgroup'), type: 'text' },
      { key: 'n', label: 'n', type: 'integer' },
      ...(counted ? [{ key: 'events', label: t('events'), type: 'integer' }] : []),
      { key: 'ratio', label: ratio, type: 'estimate', unit: 'ratioUnit' },
      { key: 'limits', label: T('ci', { level }), type: 'interval', unit: 'ratioUnit' },
      ...(robust || !tested ? [] : [{ key: 'p', label: T('pInteraction'), type: 'p' }]),
    ],
    rows: [
      line(rows[0], T('allRows')),
      ...tests.flatMap((test) => [
        { name: nameOfColumn(record, test.columnId), n: '', events: '', ratio: '', limits: '', p: test.p },
        ...rows.filter(({ columnId }) => columnId === test.columnId).map((row) => line(row, `\u2003${row.level}`)),
      ]),
    ],
    notes: [contrastText(record, T, ratio), T('subgroupModel'), robust ? T('subgroupNoTest') : tested ? T('subgroupTest') : '', ...notes],
  };
}

/** The ratios in the subgroups, with the p-values of the interactions below. */
export function subgroupFigure(record, { T, W, locale, ratio, confLevel }) {
  const { subgroups } = record.result;
  if (!subgroups) return [];
  const format = createResultFormatter(locale);
  const rows = subgroups.rows.map((row) => {
    const item = { name: row.columnId ? `${nameOfColumn(record, row.columnId)}: ${row.level}` : W('allRows'), estimate: row.ratio, lower: row.lower, upper: row.upper };
    return { ...item, text: Number.isFinite(row.ratio) ? estimateText(item) : '' };
  });
  if (!rows.some(({ estimate }) => Number.isFinite(estimate))) return [];
  const tests = subgroups.tests.filter(({ p }) => Number.isFinite(p)).map(({ columnId, p }) => `${nameOfColumn(record, columnId)}: ${format.p(p)}`);
  return [{
    id: 'subgroups', label: T('subgroups'), kind: 'estimates', height: Math.max(220, 90 + 46 * rows.length), options: {},
    note: [contrastText(record, W, ratio), ...(tests.length ? [`${W('pInteraction')}: ${tests.join('; ')}`] : [])].join(' / '),
    payload: { layers: { rows, reference: 1, log: true }, xLabel: `${ratio} (${W('ci', { level: Number((100 * confLevel).toFixed(4)) })})`, bareLabels: { xLabel: ratio }, yLabel: '', numeric: true },
  }];
}
