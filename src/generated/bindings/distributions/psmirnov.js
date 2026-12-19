// rStats.js psmirnov (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'psmirnov', area: 'distributions', category: 'describe',
  title: { en: "Two-sample Smirnov statistic distribution function", ja: "2標本Smirnov統計量の累積分布関数" },
  terms: { en: ["two-sample Smirnov","Kolmogorov-Smirnov","cumulative distribution","sample sizes","exact probability"], ja: ["2標本Smirnov","Kolmogorov–Smirnov","累積分布関数","標本サイズ","正確確率"] },
  overloads: [{ id: 'sig-01', example: { values: { q: 0.5, sizes: [4, 5], 'options.alternative': 'two.sided' } } }],
};
