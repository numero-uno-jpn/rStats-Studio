// rStats.js pwrT2nTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwrT2nTest', area: 'tests', category: 'compare',
  title: { en: "Power of a two-sample t test with unequal sample sizes", ja: "不等標本サイズの 2 標本 t 検定の検出力" },
  terms: { en: ["two-sample t test","unequal sample sizes","power analysis","Cohen d","effect size"], ja: ["2標本t検定","不等標本サイズ","検出力分析","Cohenのd","効果量"] },
  overloads: [{ id: 'sig-01', solves: [['options.power'], ['options.n1'], ['options.n2'], ['options.d']], example: { values: {"options.n1":30,"options.n2":45,"options.d":0.5,"options.sigLevel":0.05} } }],
};
