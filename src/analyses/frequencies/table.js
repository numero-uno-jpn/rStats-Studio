/** How often each category occurs. */
function countsTable({ values, variable }, { t, format }) {
  return {
    id: 'frequencies', title: `${variable}: ${t('frequencies')}`,
    columns: [{ key: 'name', label: t('category'), type: 'text' }, { key: 'count', label: t('count'), type: 'integer' }, { key: 'percent', label: t('percent'), type: 'number' }],
    rows: values.rows.map(({ level, count, percent }) => ({ name: String(level), count, percent: `${format.number(percent, 1)}%` })),
    notes: [`${t('validObservations')}: ${values.n}`, `${t('missing')}: ${values.missing}`],
  };
}

export function tables({ result }, texts) {
  if (!result.values.rows) return [];
  return [...(result.goodness ? [goodnessTable(result, texts)] : []), countsTable(result, texts)];
}

/** The observed and the expected counts of the categories, with the test of all of them together. */
function goodnessTable({ goodness, variable }, { T, t, format }) {
  const { levels, equal, observed, expected, stdres, statistic, df, p } = goodness;
  const n = observed.reduce((sum, count) => sum + count, 0);
  const percent = (value) => `${format.number(100 * value / n, 1)}%`;
  return {
    id: 'goodness', title: T('goodness', { name: variable }),
    columns: [
      { key: 'name', label: t('category'), type: 'text' }, { key: 'observed', label: T('goodnessObserved'), type: 'estimate' },
      { key: 'expected', label: T('goodnessExpected'), type: 'estimate' }, { key: 'residual', label: T('goodnessResidual'), type: 'estimate' },
    ],
    rows: levels.map((level, i) => ({ name: level, observed: `${observed[i]} (${percent(observed[i])})`, expected: `${format.number(expected[i], 1)} (${percent(expected[i])})`, residual: format.number(stdres[i], 2) })),
    notes: [
      `χ² = ${format.number(statistic, 2)}, ${T('df')} = ${df}, ${t('p')}: ${format.p(p)}`,
      T(equal ? 'goodnessEqual' : 'goodnessGiven'), T('goodnessResidualNote'),
      expected.some((count) => count < 5) ? T('goodnessSmall') : '',
    ],
  };
}
