// rStats.js wpRmanova (rstats-ui metadata: tests-5.json).
export default {
  fn: 'wpRmanova', area: 'tests', category: 'compare',
  title: { en: "Power of repeated-measures ANOVA", ja: "反復測定分散分析の検出力" },
  terms: { en: ["WebPower", "repeated measures ANOVA", "within effect", "between effect", "interaction", "power"], ja: ["WebPower", "反復測定分散分析", "被験者内効果", "被験者間効果", "交互作用", "検出力"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.f']], example: { values: { 'options.n': 60, 'options.ng': 3, 'options.nm': 4, 'options.f': 0.25, 'options.nscor': 0.8, 'options.alpha': 0.05, 'options.power': null, 'options.type': 1 } }}],
};
