// rStats.js pnbinom (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pnbinom', area: 'distributions', category: 'describe',
  title: { en: "Negative binomial distribution function", ja: "負の二項分布の累積分布関数" },
  terms: { en: ["negative binomial distribution","cumulative distribution","number of failures","dispersion","discrete distribution"], ja: ["負の二項分布","累積分布関数","失敗回数","分散パラメータ","離散分布"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0, 1, 2, 3, 4, 5, 6], size: 5, options: { prob: 0.4 } } } }],
};
