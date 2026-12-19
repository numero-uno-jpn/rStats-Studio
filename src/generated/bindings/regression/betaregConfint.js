// rStats.js betaregConfint (rstats-ui metadata: regression-1.json).
export default {
  fn: 'betaregConfint', area: 'regression', category: 'models',
  title: { en: "Confidence intervals for beta regression coefficients", ja: "ベータ回帰係数の信頼区間" },
  terms: { en: ["beta regression", "confidence intervals", "Wald intervals", "regression coefficients"], ja: ["ベータ回帰", "信頼区間", "Wald区間", "回帰係数"] },
  overloads: [{ id: 'sig-01', models: { fit: ['betareg'] }, example: { data: { dataset: 'beta-proportions' }, models: { fit: 'betareg' } }}],
};
