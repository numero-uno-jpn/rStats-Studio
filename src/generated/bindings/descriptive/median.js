// rStats.js median (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'median', area: 'descriptive', category: 'describe',
  title: { en: "Median", ja: "中央値" },
  terms: { en: ["median", "quantile", "central tendency", "robust location"], ja: ["中央値", "分位点", "代表値", "ロバスト位置"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.naRm': true } }}],
};
