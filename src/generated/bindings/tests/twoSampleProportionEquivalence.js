// rStats.js twoSampleProportionEquivalence (rstats-ui metadata: tests-5.json).
export default {
  fn: 'twoSampleProportionEquivalence', area: 'tests', category: 'compare',
  title: { en: "Sample size for equivalence of two proportions", ja: "2 比率の同等性試験の標本サイズ" },
  terms: { en: ["sample size", "two proportions", "equivalence", "equivalence margin", "allocation ratio"], ja: ["標本サイズ", "2比率", "同等性", "同等性マージン", "割付比"] },
  overloads: [{ id: 'sig-01', example: { values: { alpha: 0.05, beta: 0.2, p1: 0.35, p2: 0.3, k: 1, delta: 0.05, margin: 0.1 } }}],
};
