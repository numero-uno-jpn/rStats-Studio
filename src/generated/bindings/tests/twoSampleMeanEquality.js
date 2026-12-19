// rStats.js twoSampleMeanEquality (rstats-ui metadata: tests-4.json).
export default {
  fn: 'twoSampleMeanEquality', area: 'tests', category: 'compare',
  title: { en: "Sample size for equality of two means", ja: "2 平均の同等性検定の標本サイズ" },
  terms: { en: ["sample size", "two means", "equality test", "allocation ratio", "power"], ja: ["標本サイズ", "2平均", "同等性検定", "割付比", "検出力"] },
  overloads: [{ id: 'sig-01', example: { values: { alpha: 0.05, beta: 0.2, sigma: 10, k: 1, margin: 2 } }}],
};
