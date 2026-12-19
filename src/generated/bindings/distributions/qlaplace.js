// rStats.js qlaplace (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qlaplace', area: 'distributions', category: 'describe',
  title: { en: "Laplace distribution quantile", ja: "ラプラス分布の分位点" },
  terms: { en: ["Laplace distribution","quantile function","location parameter","scale parameter","double exponential"], ja: ["ラプラス分布","分位点関数","位置パラメータ","尺度パラメータ","二重指数分布"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], 'options.mu': 0, 'options.sigma': 1 } } }],
};
