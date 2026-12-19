// rStats.js rpareto (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'rpareto', area: 'distributions', category: 'describe',
  title: { en: "Random variates from the Pareto distribution", ja: "パレート分布からの乱数" },
  terms: { en: ["Pareto distribution","random variates","shape parameter","scale parameter","heavy tail"], ja: ["パレート分布","乱数","形状パラメータ","尺度パラメータ","厚い裾"] },
  overloads: [{ id: 'sig-01', example: { values: { n: 5, 'options.a': 1, 'options.b': 2 } } }],
};
