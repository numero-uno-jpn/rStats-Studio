import { createResultFormatter } from '../../services/result-table.js';
import { estimateText } from '../contingency/figures.js';
import { nameOfColumn } from '../table-shared.js';
import { contrastText } from './table.js';

/** The hazard ratios in the subgroups, with the p-values of the interactions below. The others have a chart of their own. */
export function figures(record, { T, W, t, locale }) {
  const { subgroups, confLevel } = record.result;
  if (!subgroups) return [];
  const format = createResultFormatter(locale);
  const rows = subgroups.rows.map((row) => {
    const item = { name: row.columnId ? `${nameOfColumn(record, row.columnId)}: ${row.level}` : W('allRows'), estimate: row.ratio, lower: row.lower, upper: row.upper };
    return { ...item, text: Number.isFinite(row.ratio) ? estimateText(item) : '' };
  });
  if (!rows.some(({ estimate }) => Number.isFinite(estimate))) return [];
  const tests = subgroups.tests.filter(({ p }) => Number.isFinite(p)).map(({ columnId, p }) => `${nameOfColumn(record, columnId)}: ${format.p(p)}`);
  return [{
    id: 'subgroups', label: T('subgroupRatios'), kind: 'estimates', height: Math.max(220, 90 + 46 * rows.length), options: {},
    note: [contrastText(record, W), ...(tests.length ? [`${W('pInteraction')}: ${tests.join('; ')}`] : [])].join(' / '),
    payload: { layers: { rows, reference: 1, log: true }, xLabel: `${t('hazardRatio')} (${W('ci', { level: Number((100 * confLevel).toFixed(4)) })})`, yLabel: '', numeric: true },
  }];
}
