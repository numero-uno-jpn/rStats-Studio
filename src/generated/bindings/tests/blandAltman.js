// rStats.js blandAltman (rstats-ui metadata: tests.json).
export default {
  fn: 'blandAltman',
  area: 'tests',
  category: 'relationships',
  title: { en: 'Bland–Altman analysis', ja: 'Bland・Altman 分析' },
  terms: {
    en: ['Bland-Altman', 'agreement', 'limits of agreement', 'measurement methods', 'mean difference'],
    ja: ['Bland・Altman分析', '一致性', '一致限界', '測定法', '平均差'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'values', y: 'values' },
      example: { data: { dataset: 'paired-measurements' }, columns: { x: 'method_a', y: 'method_b' } },
    }
  ],
};
