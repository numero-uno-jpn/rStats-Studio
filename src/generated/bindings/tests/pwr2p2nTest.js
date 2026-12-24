// rStats.js pwr2p2nTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwr2p2nTest', area: 'tests', category: 'compare',
  title: { en: "Power of a two-proportion test with unequal sample sizes", ja: "不等標本サイズの 2 比率検定の検出力" },
  terms: { en: ["power analysis","two proportions","unequal sample sizes","effect size","arcsine transformation"], ja: ["検出力分析","2比率","不等標本サイズ","効果量","逆正弦変換"] },
  overloads: [{ id: 'sig-01', solves: [['options.power'], ['options.n1'], ['options.n2'], ['options.h']], example: { values: {"options.h":0.4,"options.n1":100,"options.n2":120,"options.sigLevel":0.05} } }],
};
