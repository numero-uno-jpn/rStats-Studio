// rStats.js ppareto (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'ppareto', area: 'distributions', category: 'describe',
  title: { en: "Pareto distribution function", ja: "パレート分布の累積分布関数" },
  terms: { en: ["Pareto distribution","cumulative distribution","shape parameter","scale parameter","heavy tail"], ja: ["パレート分布","累積分布関数","形状パラメータ","尺度パラメータ","厚い裾"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [1, 1.5, 2, 3, 4, 6], 'options.a': 2, 'options.b': 1 } } }],
};
