// rStats.js pwrPTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwrPTest', area: 'tests', category: 'compare',
  title: { en: "Power of a one-proportion test", ja: "1 比率検定の検出力" },
  terms: { en: ["one proportion","power analysis","effect size","sample size","arcsine transformation"], ja: ["1比率","検出力分析","効果量","標本サイズ","逆正弦変換"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.h']], example: { values: {"options.h":0.4,"options.n":100,"options.sigLevel":0.05} } }],
};
