// rStats.js pwr2pTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwr2pTest', area: 'tests', category: 'compare',
  title: { en: "Power of a two-proportion test with equal sample sizes", ja: "等標本サイズの 2 比率検定の検出力" },
  terms: { en: ["power analysis","two proportions","equal sample sizes","effect size","arcsine transformation"], ja: ["検出力分析","2比率","等標本サイズ","効果量","逆正弦変換"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.h']], example: { values: {"options.h":0.4,"options.n":100,"options.sigLevel":0.05} } }],
};
