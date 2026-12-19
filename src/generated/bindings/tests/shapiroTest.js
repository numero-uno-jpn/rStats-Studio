// rStats.js shapiroTest (rstats-ui metadata: tests.json).
export default {
  fn: 'shapiroTest', area: 'tests', category: 'describe',
  title: { en: 'Shapiro–Wilk test', ja: 'シャピロ・ウィルク検定' },
  terms: { en: ['Shapiro-Wilk', 'normality', 'normal distribution', 'distribution test'], ja: ['シャピロ・ウィルク検定', '正規性', '正規分布', '分布の検定'] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } }}],
};
