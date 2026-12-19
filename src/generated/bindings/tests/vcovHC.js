// rStats.js vcovHC (rstats-ui metadata: tests-5.json).
export default {
  fn: 'vcovHC', area: 'tests', category: 'models',
  title: { en: "Heteroskedasticity-consistent covariance matrix of model coefficients", ja: "モデル係数の不均一分散頑健共分散行列" },
  terms: { en: ["heteroskedasticity-consistent", "HC standard errors", "covariance matrix", "lm", "glm", "sandwich"], ja: ["不均一分散頑健", "HC標準誤差", "共分散行列", "lm", "glm", "sandwich"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm', 'glm'] }, example: { data: { dataset: 'mediation-regression-demo' }, models: { fit: 'lm' } }}],
};
