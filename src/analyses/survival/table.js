/** Below the tables of the engine: how long the people were followed. The values are those of rStats.js. */
export function followUpTables({ result, tableLocale }, { T, t }) {
  const { followUp, confLevel } = result;
  if (!followUp) return [];
  // No lower limit, no interval: none was asked for, or there are too few people. Only the upper one can be open.
  const known = (limit) => limit !== null && limit !== undefined;
  const withLimits = followUp.some(({ median: [, lower] }) => known(lower));
  const level = Number(100 * confLevel).toLocaleString(tableLocale, { maximumFractionDigits: 4 });
  return [{
    id: 'followUp', title: T('followUp'),
    columns: [
      { key: 'name', label: T('psGroup'), type: 'text' }, { key: 'n', label: 'n', type: 'integer' }, { key: 'censored', label: t('censored'), type: 'integer' },
      { key: 'median', label: T('psMedian'), type: 'estimate' }, ...(withLimits ? [{ key: 'limits', label: T('ci', { level }), type: 'interval' }] : []),
    ],
    rows: followUp.map(({ name, n, censored, median: [median, lower, upper] }) => ({ name: name || t('overall'), n, censored, median: median ?? '—', limits: known(median) && known(lower) ? [lower, upper ?? Infinity] : '', unit: median || undefined })),
    notes: [T('followUpNote'), followUp.some(({ median: [median] }) => median === null || median === undefined) ? T('followUpNone') : ''],
  }];
}
