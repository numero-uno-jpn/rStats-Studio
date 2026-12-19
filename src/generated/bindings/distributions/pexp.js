// rStats.js pexp (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pexp', area: 'distributions', category: 'describe',
  title: { en: "Exponential distribution function", ja: "指数分布の累積分布関数" },
  terms: { en: ["exponential distribution","cumulative distribution","rate parameter","waiting time","survival probability"], ja: ["指数分布","累積分布関数","率パラメータ","待ち時間","生存確率"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0, 0.25, 0.5, 1, 2, 4], 'options.rate': 1.5 } } }],
};
