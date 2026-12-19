// rStats.js geeQIC (rstats-ui metadata: regression-1.json).
export default {
  fn: 'geeQIC',
  area: 'regression',
  category: 'models',
  title: { en: "Quasi-likelihood information criteria for GEE", ja: "GEE の準尤度情報量規準" },
  terms: { en: ["GEE", "QIC", "quasi-likelihood", "model selection", "working correlation"], ja: ["GEE", "QIC", "準尤度", "モデル選択", "作業相関"] },
  overloads: [{ id: 'sig-01', models: { fit: ['geeglm'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'geeglm' } } }],
};
