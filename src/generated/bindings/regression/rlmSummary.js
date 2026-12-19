// rStats.js rlmSummary (rstats-ui metadata: regression-1.json).
export default {
  fn: 'rlmSummary',
  area: 'regression',
  category: 'models',
  title: { en: "Summary of a robust regression model", ja: "ロバスト回帰モデルの要約" },
  terms: { en: ["robust regression", "model summary", "coefficient table", "robust standard errors", "MASS rlm"], ja: ["ロバスト回帰", "モデル要約", "係数表", "ロバスト標準誤差", "MASS rlm"] },
  overloads: [{ id: 'sig-01', models: { fit: ['rlm'] }, hidden: ['options'], example: { data: { dataset: 'numerical-stress' }, models: { fit: 'rlm' } } }],
};
