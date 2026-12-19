// rStats.js pgrubbs (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pgrubbs',
  area: 'tests',
  category: 'describe',
  title: { en: "Grubbs statistic cumulative distribution", ja: "Grubbs 統計量の累積分布関数" },
  terms: { en: ["Grubbs statistic", "cumulative distribution", "outlier test", "type 10", "probability"], ja: ["Grubbs統計量", "累積分布", "外れ値検定", "type 10", "確率"] },
  overloads: [{ id: 'sig-01', columns: { q: 'values' }  , example: { data: { dataset: 'basic-vectors' }, columns: { q: 'x' }, values: { n: 20 } }}],
};
