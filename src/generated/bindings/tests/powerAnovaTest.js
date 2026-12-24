// rStats.js powerAnovaTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'powerAnovaTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Power of a one-way ANOVA test (from variances)", ja: "一元配置分散分析の検出力 (分散から)" },
  terms: { en: ["ANOVA power", "sample size", "balanced design", "F test", "power analysis"], ja: ["分散分析の検出力", "標本サイズ", "均衡デザイン", "F検定", "検出力分析"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.groups'], ['options.betweenVar'], ['options.withinVar']], example: { values: { 'options.groups': 3, 'options.n': 20, 'options.betweenVar': 1.5, 'options.withinVar': 4, 'options.sigLevel': 0.05 } }}],
};
