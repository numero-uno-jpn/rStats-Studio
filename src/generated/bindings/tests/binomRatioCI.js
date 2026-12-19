// rStats.js binomRatioCI (rstats-ui metadata: tests.json).
export default {
  fn: 'binomRatioCI',
  area: 'tests',
  category: 'compare',
  title: { en: 'Proportion ratio confidence interval', ja: '比率比の信頼区間' },
  terms: {
    en: ['proportion ratio', 'risk ratio', 'confidence interval', 'two proportions'],
    ja: ['比率比', 'リスク比', '信頼区間', '2つの比率'],
  },
  overloads: [
    {
      id: 'sig-01',
      example: { values: { x1: 42, n1: 60, x2: 35, n2: 58 } },
    }
  ],
};
