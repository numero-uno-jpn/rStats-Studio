// rStats.js powerTTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'powerTTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Power of a t test (from the difference and SD)", ja: "t 検定の検出力 (平均の差と標準偏差から)" },
  terms: { en: ["t test", "power analysis", "sample size", "mean difference", "standard deviation"], ja: ["t検定", "検出力分析", "標本サイズ", "平均差", "標準偏差"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.delta']], example: { values: { 'options.n': 30, 'options.delta': 0.5, 'options.sd': 1, 'options.sigLevel': 0.05 } }}],
};
