// rStats.js qnbinom (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qnbinom', area: 'distributions', category: 'describe',
  title: { en: "Negative binomial distribution quantile", ja: "負の二項分布の分位点" },
  terms: { en: ["negative binomial distribution","quantile function","number of failures","dispersion","discrete distribution"], ja: ["負の二項分布","分位点関数","失敗回数","分散パラメータ","離散分布"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], size: 5, options: { prob: 0.4 } } } }],
};
