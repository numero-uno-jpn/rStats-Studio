// rStats.js wpCorrelation (rstats-ui metadata: tests-5.json).
export default {
  fn: 'wpCorrelation', area: 'tests', category: 'relationships',
  title: { en: "Power and sample size for a correlation test", ja: "相関検定の検出力と標本サイズ" },
  terms: { en: ["WebPower", "correlation", "partial correlation", "Fisher z", "power analysis"], ja: ["WebPower", "相関", "偏相関", "Fisherのz", "検出力分析"] },
  overloads: [{ id: 'sig-01', solves: [['options.n'], ['options.power'], ['options.r']], example: { values: { 'options.n': 100, 'options.r': 0.3, 'options.power': null, 'options.alpha': 0.05, 'options.p': 1 } }}],
};
