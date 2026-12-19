// rStats.js qbinom (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qbinom', area: 'distributions', category: 'describe',
  title: { en: "Binomial distribution quantile", ja: "二項分布の分位点" },
  terms: { en: ["binomial distribution","quantile function","success probability","sample size","discrete distribution"], ja: ["二項分布","分位点関数","成功確率","標本サイズ","離散分布"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], size: 10, prob: 0.3 } } }],
};
