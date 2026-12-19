// rStats.js adTest (rstats-ui metadata: tests.json).
export default {
  fn: 'adTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Anderson–Darling normality test', ja: 'アンダーソン・ダーリング正規性検定' },
  terms: {
    en: ['Anderson-Darling', 'normality test', 'goodness of fit', 'normal distribution'],
    ja: ['アンダーソン・ダーリング検定', '正規性検定', '適合度検定', '正規分布'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'values' },
      example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } },
    }
  ],
};
