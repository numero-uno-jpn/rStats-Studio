// rStats.js rqPredictInterval (rstats-ui metadata: regression-1.json).
export default {
  fn: 'rqPredictInterval',
  area: 'regression',
  category: 'models',
  title: { en: "Prediction intervals from quantile regression", ja: "分位点回帰の予測区間" },
  terms: { en: ["quantile regression", "prediction intervals", "conditional quantiles", "new data", "quantreg"], ja: ["分位点回帰", "予測区間", "条件付き分位点", "新しいデータ", "quantreg"] },
  overloads: [{ id: 'sig-01', models: { fit: ['rq'] }, example: { data: { dataset: 'rehab-programme' }, models: { fit: { fn: 'rq', slots: { response: 'walk_metres', predictors: ['age', 'severity', 'joined'] }, levels: {}, values: { 'options.tau': 0.5 } } }, values: { 'options.interval': 'confidence' } } }],
};
