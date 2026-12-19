// rStats.js rlmVcov (rstats-ui metadata: regression-1.json).
export default {
  fn: 'rlmVcov',
  area: 'regression',
  category: 'models',
  title: { en: "Coefficient covariance of a robust regression model", ja: "ロバスト回帰モデル係数の共分散" },
  terms: { en: ["robust regression", "coefficient covariance", "variance covariance matrix", "MASS rlm"], ja: ["ロバスト回帰", "係数共分散", "分散共分散行列", "MASS rlm"] },
  overloads: [{ id: 'sig-01', models: { fit: ['rlm'] }, hidden: ['options'], example: { data: { dataset: 'numerical-stress' }, models: { fit: 'rlm' } } }],
};
