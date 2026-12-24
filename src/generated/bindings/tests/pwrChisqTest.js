// rStats.js pwrChisqTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwrChisqTest', area: 'tests', category: 'compare',
  title: { en: "Power of a chi-square test", ja: "カイ二乗検定の検出力" },
  terms: { en: ["chi-square power","effect size","sample size","degrees of freedom","power analysis"], ja: ["カイ二乗検定の検出力","効果量","標本サイズ","自由度","検出力分析"] },
  overloads: [{ id: 'sig-01', solves: [['options.N'], ['options.power'], ['options.w']], example: { values: {"options.w":0.3,"options.N":150,"options.df":2,"options.sigLevel":0.05} } }],
};
