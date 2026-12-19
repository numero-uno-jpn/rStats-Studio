// rStats.js propTrendTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'propTrendTest', area: 'tests', category: 'relationships',
  title: { en: "Chi-square test for trend in proportions", ja: "比率の傾向に関するカイ二乗検定" },
  terms: { en: ["proportion trend", "chi-square trend", "success counts", "ordered groups", "dose response"], ja: ["比率の傾向", "カイ二乗傾向検定", "成功数", "順序群", "用量反応"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', n: 'values', score: 'values' }, example: { values: { x: [5, 9, 17, 24], n: [40, 45, 50, 55], score: [0, 1, 2, 3] } }}],
};
