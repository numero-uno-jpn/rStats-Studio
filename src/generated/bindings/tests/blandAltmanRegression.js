// rStats.js blandAltmanRegression (rstats-ui metadata: tests.json).
export default {
  fn: 'blandAltmanRegression',
  area: 'tests',
  category: 'relationships',
  title: { en: 'Regression-based limits of agreement', ja: '回帰に基づく一致限界' },
  terms: {
    en: ['Bland-Altman regression', 'limits of agreement', 'proportional bias', 'measurement agreement'],
    ja: ['Bland・Altman回帰', '一致限界', '比例バイアス', '測定の一致'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'values', y: 'values' },
      example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' } },
    }
  ],
};
