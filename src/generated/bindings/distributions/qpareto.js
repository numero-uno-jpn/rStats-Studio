// rStats.js qpareto (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qpareto', area: 'distributions', category: 'describe',
  title: { en: "Pareto distribution quantile", ja: "パレート分布の分位点" },
  terms: { en: ["Pareto distribution","quantile function","shape parameter","scale parameter","heavy tail"], ja: ["パレート分布","分位点関数","形状パラメータ","尺度パラメータ","厚い裾"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], 'options.a': 2, 'options.b': 1 } } }],
};
