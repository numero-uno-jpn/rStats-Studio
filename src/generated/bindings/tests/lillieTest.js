// rStats.js lillieTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lillieTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Lilliefors test for normality", ja: "Lilliefors の正規性検定" },
  terms: { en: ["Lilliefors test", "Kolmogorov Smirnov", "normality test", "normal distribution", "goodness of fit"], ja: ["Lilliefors検定", "Kolmogorov–Smirnov", "正規性検定", "正規分布", "適合度"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } }}],
};
