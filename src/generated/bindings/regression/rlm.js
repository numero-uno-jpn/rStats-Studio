// rStats.js rlm (rstats-ui metadata: regression-1.json).
export default {
  fn: 'rlm',
  area: 'regression',
  category: 'models',
  title: { en: "Robust M regression", ja: "ロバスト M 回帰" },
  terms: { en: ["robust regression", "M estimation", "Huber", "Tukey bisquare", "outlier resistance", "MASS rlm"], ja: ["ロバスト回帰", "M推定", "Huber", "Tukey bisquare", "外れ値耐性", "MASS rlm"] },
  fits: true,
  overloads: [{ id: 'sig-01', factorTerms: true, formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '目的変数' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values' }, example: { data: { dataset: 'numerical-stress' }, slots: { response: 'response', predictors: ['x'] } } }],
};
