import { resultTableText } from '../../i18n/result-tables.js';
import { createResultFormatter } from '../../services/result-table.js';

/** Formatted output for one locale (see analyses/registry.js): rStats.js format() of each result object. */
export function format(result, code, { api }) {
  const [T, number] = [resultTableText(code), createResultFormatter(code)];
  const { trend } = result;
  const line = trend ? `${T('survivalTrend')} (${trend.order.join(' < ')}): χ² = ${number.cell(trend.statistic, 'statistic')}, ${T('df')} = ${trend.df}, p = ${number.cell(trend.p, 'p')}` : '';
  return [...[result.values, result.comparison].filter(Boolean).map((part) => api.formatResult(part, code)), line].filter(Boolean).join('\n\n');
}
