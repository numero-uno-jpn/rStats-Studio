// rStats.js pwrNormTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwrNormTest', area: 'tests', category: 'compare',
  title: { en: "Power of a normal-mean test", ja: "正規母平均検定の検出力" },
  terms: { en: ["normal mean","known variance","power analysis","effect size","sample size"], ja: ["正規母平均","既知分散","検出力分析","効果量","標本サイズ"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.d']], example: { values: {"options.d":0.5,"options.n":40,"options.sigLevel":0.05} } }],
};
