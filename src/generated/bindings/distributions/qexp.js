// rStats.js qexp (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qexp', area: 'distributions', category: 'describe',
  title: { en: "Exponential distribution quantile", ja: "指数分布の分位点" },
  terms: { en: ["exponential distribution","quantile function","rate parameter","waiting time","continuous distribution"], ja: ["指数分布","分位点関数","率パラメータ","待ち時間","連続分布"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], 'options.rate': 1.5 } } }],
};
