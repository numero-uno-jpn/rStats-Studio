// rStats.js pearsonTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pearsonTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Pearson chi-square test for normality", ja: "正規性の Pearson カイ二乗検定" },
  terms: { en: ["Pearson normality test", "chi-square goodness of fit", "normal distribution", "frequency classes"], ja: ["Pearson正規性検定", "カイ二乗適合度検定", "正規分布", "度数階級"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }  , example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } }}],
};
