// rStats.js geeVcov (rstats-ui metadata: regression-1.json).
export default {
  fn: 'geeVcov',
  area: 'regression',
  category: 'models',
  title: { en: "Coefficient covariance of a GEE model", ja: "GEE モデル係数の共分散" },
  terms: { en: ["GEE", "coefficient covariance", "robust sandwich", "model-based covariance"], ja: ["GEE", "係数共分散", "ロバストサンドイッチ", "モデルベース共分散"] },
  overloads: [{ id: 'sig-01', models: { fit: ['geeglm'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'geeglm' }, values: { 'options.type': 'robust' } } }],
};
