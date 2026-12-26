// rStats.js geeglm (rstats-ui metadata: regression-1.json).
export default {
  fn: 'geeglm',
  area: 'regression',
  category: 'models',
  title: { en: "Generalized estimating equations model", ja: "一般化推定方程式モデル" },
  terms: { en: ["GEE", "generalized estimating equations", "marginal model", "clustered data", "working correlation", "longitudinal data"], ja: ["GEE", "一般化推定方程式", "周辺モデル", "クラスター化データ", "作業相関", "縦断データ"] },
  fits: true,
  overloads: [{ id: 'sig-01', hidden: ['options.std.err'], formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '目的変数' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.id': 'name', 'options.waves': 'name', 'options.weights': 'values', 'options.offset': 'values' }, example: { data: { dataset: 'longitudinal-mixed' }, slots: { response: 'outcome', predictors: ['time', 'treatment'] }, columns: { 'options.id': 'subject_id', 'options.waves': 'time' }, values: { 'options.corstr': 'ar1' } } }],
};
