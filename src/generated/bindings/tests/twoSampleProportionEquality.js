// rStats.js twoSampleProportionEquality (rstats-ui metadata: tests-4.json).
export default {
  fn: 'twoSampleProportionEquality', area: 'tests', category: 'compare',
  title: { en: "Sample size for a test of the difference between two proportions", ja: "2 比率の差の検定の標本サイズ" },
  terms: { en: ["sample size", "two proportions", "test of a difference", "allocation ratio", "power"], ja: ["標本サイズ", "2比率", "差の検定", "症例数", "割付比", "検出力"] },
  overloads: [{ id: 'sig-01', example: { values: { alpha: 0.05, beta: 0.2, p1: 0.3, p2: 0.45, k: 1 } }}],
};
