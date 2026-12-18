// rStats.js binomCI (rstats-ui metadata: tests.json).
export default {
  fn: 'binomCI',
  area: 'tests',
  category: 'compare',
  title: { en: 'Binomial proportion confidence interval', ja: '二項比率の信頼区間' },
  terms: {
    en: ['binomial proportion', 'confidence interval', 'successes', 'trials', 'Wilson interval'],
    ja: ['二項比率', '信頼区間', '成功数', '試行数', 'ウィルソン区間'],
  },
  overloads: [
    {
      id: 'sig-01',
      example: { values: { x: 42, n: 60 } },
    }
  ],
};
