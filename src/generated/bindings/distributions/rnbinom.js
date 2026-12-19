// rStats.js rnbinom (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'rnbinom', area: 'distributions', category: 'describe',
  title: { en: "Random variates from the negative binomial distribution", ja: "負の二項分布からの乱数" },
  terms: { en: ["negative binomial distribution","random variates","number of failures","dispersion","discrete distribution"], ja: ["負の二項分布","乱数","失敗回数","分散パラメータ","離散分布"] },
  overloads: [{ id: 'sig-01', example: { values: { n: 5, size: 5, 'options.prob': 0.4 } } }],
};
