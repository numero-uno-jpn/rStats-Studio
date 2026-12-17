// rStats.js qqline (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'qqline',
  area: 'descriptive',
  category: 'describe',
  title: { en: "Reference line for a Q-Q plot", ja: "Q-Q プロットの基準線" },
  terms: { en: ["Q-Q plot", "reference line", "theoretical quantiles", "quartiles", "normal distribution"], ja: ["Q-Qプロット", "基準線", "理論分位点", "四分位数", "正規分布"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, hidden: ['options.distribution'] }],
};
