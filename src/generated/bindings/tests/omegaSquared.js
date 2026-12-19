// rStats.js omegaSquared (rstats-ui metadata: tests-3.json).
export default {
  fn: 'omegaSquared',
  area: 'tests',
  category: 'compare',
  title: { en: "Omega squared effect sizes", ja: "ω 二乗効果量" },
  terms: { en: ["omega squared", "effect size", "ANOVA", "partial effect size", "confidence interval"], ja: ["ω二乗", "効果量", "分散分析", "偏ω二乗", "信頼区間"] },
  overloads: [{ id: 'sig-01', models: { model: ['anova', 'Anova', 'aov', 'aovSummary', 'lm'] }  , example: { data: { sample: 'palmer-penguins' }, models: { model: 'aov' } }}],
};
