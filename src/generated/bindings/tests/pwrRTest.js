// rStats.js pwrRTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwrRTest', area: 'tests', category: 'relationships',
  title: { en: "Power of a correlation test", ja: "相関検定の検出力" },
  terms: { en: ["correlation","Fisher z","power analysis","sample size","effect size"], ja: ["相関","Fisherのz","検出力分析","標本サイズ","効果量"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.r']], example: { values: {"options.n":100,"options.r":0.3,"options.sigLevel":0.05} } }],
};
