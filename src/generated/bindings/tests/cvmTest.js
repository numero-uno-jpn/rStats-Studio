// rStats.js cvmTest (rstats-ui metadata: tests-1.json).
export default {
  fn: 'cvmTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Cramér–von Mises normality test', ja: 'クラメール・フォン・ミーゼス検定' },
  terms: {
    en: ['Cramer-von Mises', 'normality', 'goodness of fit', 'distribution test'],
    ja: ['クラメール・フォン・ミーゼス', '正規性', '適合度', '分布の検定'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'values' },
      example: { data: { sample: 'iris' }, columns: { x: 'sepal length' } },
    },
  ],
};
