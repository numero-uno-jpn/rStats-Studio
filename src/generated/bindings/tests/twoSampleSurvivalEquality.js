// rStats.js twoSampleSurvivalEquality (rstats-ui metadata: tests-5.json).
export default {
  fn: 'twoSampleSurvivalEquality', area: 'tests', category: 'survival',
  title: { en: "Sample size for equality of two hazard rates", ja: "2 ハザード率の同等性検定の標本サイズ" },
  terms: { en: ["sample size", "survival", "hazard rates", "exponential model", "accrual period"], ja: ["標本サイズ", "生存時間", "ハザード率", "指数モデル", "登録期間"] },
  overloads: [{ id: 'sig-01', example: { values: { alpha: 0.05, beta: 0.2, lam1: 0.1, lam2: 0.07, k: 1, ttotal: 5, taccrual: 2, gamma: 0.2 } }}],
};
