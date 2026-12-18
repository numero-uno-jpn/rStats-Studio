// rStats.js binomDiffEquivalenceTest (rstats-ui metadata: tests.json).
export default {
  fn: 'binomDiffEquivalenceTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Two-proportion equivalence test', ja: '2 比率の同等性検定' },
  terms: {
    en: ['equivalence test', 'two proportions', 'risk difference', 'equivalence margin', 'TOST'],
    ja: ['同等性検定', '2比率', 'リスク差', '同等性マージン', 'TOST'],
  },
  overloads: [
    {
      id: 'sig-01',
      example: { values: { x1: 48, n1: 60, x2: 46, n2: 58, 'options.margin': 0.15 } },
    }
  ],
};
