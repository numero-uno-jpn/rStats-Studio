// rStats.js plnorm (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'plnorm', area: 'distributions', category: 'describe',
  title: { en: "Log-normal distribution function", ja: "対数正規分布の累積分布関数" },
  terms: { en: ["log-normal distribution","cumulative distribution","log mean","log standard deviation","positive support"], ja: ["対数正規分布","累積分布関数","対数平均","対数標準偏差","正の台"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0.25, 0.5, 1, 2, 4], 'options.meanlog': 0, 'options.sdlog': 0.5 } } }],
};
