import { directText } from '../../i18n/direct-entry.js';

/** The means with their intervals. Nothing that would show single values: only the summaries were typed. */
export function figures(record, { T, W, t, locale }) {
  const { typedGroups: groups, typedLevel: level, values, pairwise, testInfo } = record.result;
  const cells = groups.map(({ name, mean, n, confInt: [lower, upper] }) => ({ x: name, group: null, y: mean, n, lower, upper }));
  const all = cells.flatMap(({ y, lower, upper }) => [y, lower, upper]);
  const names = groups.map(({ name }) => name);
  return [{
    id: 'means', label: T('means'), kind: 'summary',
    options: { summaryPoints: false, ...(testInfo?.mode === 'oneSample' ? { refY: Number(values.nullValue ?? 0) } : {}) },
    payload: {
      layers: { cells, points: [], categories: names, groups: [null] }, yExtent: [Math.min(...all), Math.max(...all)],
      xLabel: directText(locale)('axis.group'), yLabel: `${t('mean')} (${W('ci', { level: Number((100 * level).toFixed(4)).toLocaleString(locale) })})`, bareLabels: { yLabel: t('mean') },
    },
    pairs: pairwise ?? (names.length === 2 ? [{ group1: names[0], group2: names[1], pValue: values.pValue }] : []),
    adjusted: Boolean(pairwise?.length),
  }];
}
