// rStats.js twoSampleMeanNis (rstats-ui metadata: tests-4.json).
export default {
  fn: 'twoSampleMeanNis', area: 'tests', category: 'compare',
  title: { en: "Sample size for non-inferiority or superiority of two means", ja: "2 平均の非劣性・優越性検定の標本サイズ" },
  terms: { en: ["sample size", "non-inferiority", "superiority", "two means", "margin"], ja: ["標本サイズ", "非劣性", "優越性", "2平均", "マージン"] },
  overloads: [{ id: 'sig-01', example: { values: { alpha: 0.025, beta: 0.2, sigma: 10, k: 1, delta: -2, margin: -0.5 } }}],
};
