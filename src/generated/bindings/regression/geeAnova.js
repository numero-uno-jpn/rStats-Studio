// rStats.js geeAnova (rstats-ui metadata: regression-1.json).
export default {
  fn: 'geeAnova',
  area: 'regression',
  category: 'models',
  title: { en: "Wald tests for generalized estimating equations", ja: "一般化推定方程式の Wald 検定" },
  terms: { en: ["GEE", "generalized estimating equations", "Wald test", "nested models", "longitudinal data"], ja: ["GEE", "一般化推定方程式", "Wald検定", "入れ子モデル", "縦断データ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['geeglm'], options: ['geeglm'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'geeglm' } } }],
};
