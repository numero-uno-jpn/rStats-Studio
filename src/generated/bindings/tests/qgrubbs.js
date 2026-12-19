// rStats.js qgrubbs (rstats-ui metadata: tests-3.json).
export default {
  fn: 'qgrubbs', area: 'tests', category: 'describe',
  title: { en: "Quantile of the Grubbs statistic", ja: "Grubbs 統計量の分位点関数" },
  terms: { en: ["Grubbs statistic", "quantile", "outlier test", "type 10", "probability"], ja: ["Grubbs統計量", "分位点", "外れ値検定", "type 10", "確率"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.9, 0.95, 0.99], n: 20 } }}],
};
