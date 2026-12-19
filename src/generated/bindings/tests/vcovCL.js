// rStats.js vcovCL (rstats-ui metadata: tests-5.json).
export default {
  fn: 'vcovCL', area: 'tests', category: 'models',
  title: { en: "Clustered covariance matrix of model coefficients", ja: "モデル係数のクラスタ頑健共分散行列" },
  terms: { en: ["clustered standard errors", "cluster robust", "covariance matrix", "lm", "glm", "sandwich"], ja: ["クラスタ頑健標準誤差", "クラスタ頑健", "共分散行列", "lm", "glm", "sandwich"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm', 'glm'] }, columns: { 'options.cluster': 'values' }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' }, columns: { 'options.cluster': 'species' } }}],
};
