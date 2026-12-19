// rStats.js sfTest (rstats-ui metadata: tests-4.json).
export default {
  fn: 'sfTest', area: 'tests', category: 'compare',
  title: { en: "Shapiro–Francia test of normality", ja: "Shapiro–Francia 正規性検定" },
  terms: { en: ["Shapiro Francia", "normality test", "normal distribution", "order statistics"], ja: ["Shapiro–Francia", "正規性検定", "正規分布", "順序統計量"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } }}],
};
