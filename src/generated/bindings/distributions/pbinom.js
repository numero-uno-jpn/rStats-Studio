// rStats.js pbinom (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pbinom', area: 'distributions', category: 'describe',
  title: { en: "Binomial distribution function", ja: "二項分布の累積分布関数" },
  terms: { en: ["binomial distribution","cumulative distribution","success probability","sample size","lower tail"], ja: ["二項分布","累積分布関数","成功確率","標本サイズ","下側確率"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], size: 10, prob: 0.3 } } }],
};
