// rStats.js pwrTTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwrTTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Power of a t test (from effect size d)", ja: "t 検定の検出力 (効果量 d から)" },
  terms: { en: ["t test", "power analysis", "sample size", "Cohen d", "effect size"], ja: ["t検定", "検出力分析", "標本サイズ", "Cohenのd", "効果量"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.d']], example: { label: { en: 'Sample size for d = 0.5 and power 0.8', ja: 'd = 0.5、検出力 0.8 に要る人数' }, values: { 'options.d': 0.5, 'options.power': 0.8, 'options.sigLevel': 0.05 } } }],
};
