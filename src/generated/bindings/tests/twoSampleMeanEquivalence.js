// rStats.js twoSampleMeanEquivalence (rstats-ui metadata: tests-4.json).
export default {
  fn: 'twoSampleMeanEquivalence', area: 'tests', category: 'compare',
  title: { en: "Sample size for equivalence of two means", ja: "2 平均の同等性試験の標本サイズ" },
  terms: { en: ["sample size", "equivalence test", "two means", "equivalence margin", "power"], ja: ["標本サイズ", "同等性試験", "2平均", "同等性マージン", "検出力"] },
  overloads: [{ id: 'sig-01', example: { values: { alpha: 0.05, beta: 0.2, sigma: 10, k: 1, delta: 3, margin: 0.5 } }}],
};
