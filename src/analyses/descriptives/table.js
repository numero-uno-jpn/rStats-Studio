import { nameOfColumn, percent } from '../table-shared.js';

/** The mean with its confidence interval; the other numbers are in the table made of the result. */
export function descriptivesTables(record, { T, t }) {
  const { result, options = {}, tableLocale } = record;
  if (!result.meanInterval) return [];
  const { n, mean, confInt, df, confLevel } = result.meanInterval;
  return [{
    id: 'mean', title: T('meanIntervalOf', { name: nameOfColumn(record, options.analysisVariable) || t('variable') }),
    columns: [{ key: 'n', label: 'n', type: 'integer' }, { key: 'mean', label: t('mean'), type: 'estimate' }, { key: 'interval', label: T('ci', { level: percent(confLevel, tableLocale) }), type: 'interval' }],
    rows: [{ n, mean, interval: confInt, unit: (confInt[1] - confInt[0]) / 4 || undefined }],
    notes: [T('meanIntervalNote', { df })],
  }];
}
