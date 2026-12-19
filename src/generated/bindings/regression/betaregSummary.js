// rStats.js betaregSummary (rstats-ui metadata: regression-1.json).
export default {
  fn: 'betaregSummary', area: 'regression', category: 'models',
  title: { en: "Summary of a beta regression model", ja: "ベータ回帰モデルの要約" },
  terms: { en: ["beta regression", "model summary", "Wald tests", "mean coefficients", "precision coefficients"], ja: ["ベータ回帰", "モデル要約", "Wald検定", "平均係数", "精度係数"] },
  overloads: [{ id: 'sig-01', models: { fit: ['betareg'] }, example: { data: { dataset: 'beta-proportions' }, models: { fit: 'betareg' } }}],
};
