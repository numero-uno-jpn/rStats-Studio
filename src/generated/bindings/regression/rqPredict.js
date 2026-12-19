// rStats.js rqPredict (rstats-ui metadata: regression-1.json).
export default {
  fn: 'rqPredict',
  area: 'regression',
  category: 'models',
  title: { en: "Predictions from a quantile regression model", ja: "分位点回帰モデルの予測" },
  terms: { en: ["quantile regression", "conditional quantiles", "prediction", "new data", "quantreg"], ja: ["分位点回帰", "条件付き分位点", "予測", "新しいデータ", "quantreg"] },
  overloads: [{ id: 'sig-01', models: { fit: ['rq'] }, example: { data: { dataset: 'numerical-stress' }, models: { fit: 'rq' } } }],
};
