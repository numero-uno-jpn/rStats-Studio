// rStats.js rlaplace (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'rlaplace', area: 'distributions', category: 'describe',
  title: { en: "Random variates from the Laplace distribution", ja: "ラプラス分布からの乱数" },
  terms: { en: ["Laplace distribution","random variates","location parameter","scale parameter","double exponential"], ja: ["ラプラス分布","乱数","位置パラメータ","尺度パラメータ","二重指数分布"] },
  overloads: [{ id: 'sig-01', example: { values: { n: 5, 'options.mu': 0, 'options.sigma': 1 } } }],
};
