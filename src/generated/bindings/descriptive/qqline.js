// rStats.js qqline (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'qqline', area: 'descriptive', category: 'describe',
  title: { en: "Reference line for a Q-Q plot", ja: "Q-Q プロットの参照直線" },
  terms: { en: ["Q-Q plot", "reference line", "normal quantiles", "quartiles", "intercept slope"], ja: ["Q-Qプロット", "参照直線", "正規分位点", "四分位数", "切片・傾き"] },
  overloads: [{ id: 'sig-01', hidden: ['options.distribution'], columns: { y: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { y: 'body_mass_g' } }}],
};
