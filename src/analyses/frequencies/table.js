/** The observed and the expected counts of the categories, with the test of all of them together. */
export function tables({ result }, { T, t, format }) {
  const { goodness, variable } = result;
  if (!goodness) return [];
  const { levels, equal, observed, expected, stdres, statistic, df, p } = goodness;
  const n = observed.reduce((sum, count) => sum + count, 0);
  const percent = (value) => `${format.number(100 * value / n, 1)}%`;
  return [{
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
  }];
}
