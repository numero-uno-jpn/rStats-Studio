// rStats.js twoSampleProportionNis (rstats-ui metadata: tests-5.json).
export default {
  fn: 'twoSampleProportionNis', area: 'tests', category: 'compare',
  title: { en: "Sample size for non-inferiority or superiority of two proportions", ja: "2 比率の非劣性・優越性検定の標本サイズ" },
  terms: { en: ["sample size", "two proportions", "non-inferiority", "superiority", "allocation ratio"], ja: ["標本サイズ", "2比率", "非劣性", "優越性", "割付比"] },
  overloads: [{ id: 'sig-01', example: { values: { alpha: 0.025, beta: 0.2, p1: 0.45, p2: 0.3, k: 1, delta: 0.15, margin: 0.05 } }}],
};
