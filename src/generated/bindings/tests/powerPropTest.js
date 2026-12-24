// rStats.js powerPropTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'powerPropTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Power of a two-proportion test", ja: "2 比率検定の検出力" },
  terms: { en: ["two proportions", "power analysis", "sample size", "risk difference", "significance level"], ja: ["2比率", "検出力分析", "標本サイズ", "リスク差", "有意水準"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.p1'], ['options.p2']], example: { values: { 'options.n': 100, 'options.p1': 0.25, 'options.p2': 0.4, 'options.sigLevel': 0.05 } }}],
};
