// rStats.js twoSampleSurvivalNis (rstats-ui metadata: tests-5.json).
export default {
  fn: 'twoSampleSurvivalNis', area: 'tests', category: 'survival',
  title: { en: "Sample size for non-inferiority or superiority of two hazard rates", ja: "2 ハザード率の非劣性・優越性検定の標本サイズ" },
  terms: { en: ["sample size", "survival", "hazard rates", "non-inferiority", "superiority"], ja: ["標本サイズ", "生存時間", "ハザード率", "非劣性", "優越性"] },
  overloads: [{ id: 'sig-01', example: { values: { alpha: 0.025, beta: 0.2, lam1: 0.07, lam2: 0.1, k: 1, ttotal: 5, taccrual: 2, gamma: 0.2, margin: -0.05 } }}],
};
