// rStats.js binomDiffCI (rstats-ui metadata: tests.json).
export default {
  fn: 'binomDiffCI',
  area: 'tests',
  category: 'compare',
  title: { en: 'Difference of proportions confidence interval', ja: '比率差の信頼区間' },
  terms: {
    en: ['difference of proportions', 'risk difference', 'confidence interval', 'two proportions'],
    ja: ['比率差', 'リスク差', '信頼区間', '2つの比率'],
  },
  overloads: [
    {
      id: 'sig-01',
      example: { values: { x1: 42, n1: 60, x2: 35, n2: 58 } },
    }
  ],
};
