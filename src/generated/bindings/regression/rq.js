// rStats.js rq (rstats-ui metadata: regression-1.json).
export default {
  fn: 'rq',
  area: 'regression',
  category: 'models',
  title: { en: "Linear quantile regression", ja: "線形分位点回帰" },
  terms: { en: ["quantile regression", "conditional quantiles", "linear model", "quantreg", "median regression"], ja: ["分位点回帰", "条件付き分位点", "線形モデル", "quantreg", "中央値回帰"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '目的変数' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values' }, hidden: ['options.contrasts'], example: { data: { dataset: 'numerical-stress' }, slots: { response: 'response_clean', predictors: ['x'] }, levels: { response_clean: [], x: [] }, values: { 'options.tau': [0.25, 0.75] } } }],
};
