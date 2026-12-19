// rStats.js qqnorm (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'qqnorm', area: 'descriptive', category: 'describe',
  title: { en: "Normal Q-Q plot coordinates", ja: "正規 Q-Q プロット座標" },
  terms: { en: ["normal Q-Q plot", "theoretical quantiles", "normal scores", "plotting positions", "distribution diagnostics"], ja: ["正規Q-Qプロット", "理論分位点", "正規スコア", "プロット位置", "分布診断"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { y: 'body_mass_g' } }}],
};
