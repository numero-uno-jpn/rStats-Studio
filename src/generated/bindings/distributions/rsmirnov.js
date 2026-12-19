// rStats.js rsmirnov (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'rsmirnov', area: 'distributions', category: 'describe',
  title: { en: "Random values of the two-sample Smirnov statistic", ja: "2標本Smirnov統計量の乱数" },
  terms: { en: ["two-sample Smirnov","Kolmogorov-Smirnov","random values","sample sizes","null distribution"], ja: ["2標本Smirnov","Kolmogorov–Smirnov","乱数","標本サイズ","帰無分布"] },
  overloads: [{ id: 'sig-01', example: { values: { n: 5, sizes: [4, 5], 'options.alternative': 'two.sided' } } }],
};
