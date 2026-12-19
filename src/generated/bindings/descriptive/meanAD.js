// rStats.js meanAD (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'meanAD', area: 'descriptive', category: 'describe',
  title: { en: "Mean absolute deviation", ja: "平均絶対偏差" },
  terms: { en: ["mean absolute deviation", "meanAD", "dispersion", "absolute deviations", "robust statistics"], ja: ["平均絶対偏差", "meanAD", "散らばり", "絶対偏差", "ロバスト統計"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.center': 'median' } }}],
};
