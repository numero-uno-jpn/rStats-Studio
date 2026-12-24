// rStats.js pwrAnovaTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwrAnovaTest', area: 'tests', category: 'compare',
  title: { en: "Power of a one-way ANOVA test (from effect size f)", ja: "一元配置分散分析の検出力 (効果量 f から)" },
  terms: { en: ["ANOVA power","F test","sample size","effect size","balanced design"], ja: ["分散分析の検出力","F検定","標本サイズ","効果量","均衡デザイン"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.f'], ['options.k']], example: { values: {"options.k":3,"options.n":20,"options.f":0.25,"options.sigLevel":0.05} } }],
};
