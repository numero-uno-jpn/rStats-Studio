// rStats.js geeSummary (rstats-ui metadata: regression-1.json).
export default {
  fn: 'geeSummary',
  area: 'regression',
  category: 'models',
  title: { en: "Summary of a GEE model", ja: "GEE モデルの要約" },
  terms: { en: ["GEE", "model summary", "coefficient estimates", "robust standard errors", "Wald tests"], ja: ["GEE", "モデル要約", "係数推定", "ロバスト標準誤差", "Wald検定"] },
  overloads: [{ id: 'sig-01', models: { fit: ['geeglm'] }, hidden: ['options'], example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'geeglm' } } }],
};
