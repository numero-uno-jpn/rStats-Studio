// rStats.js predictHoltWinters (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'predictHoltWinters',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Predictions from a Holt–Winters model", ja: "Holt–Winters モデルの予測" },
  terms: { en: ["Holt Winters forecast", "seasonal smoothing", "prediction intervals", "additive model", "multiplicative model"], ja: ["Holt–Winters予測", "季節平滑", "予測区間", "加法モデル", "乗法モデル"] },
  overloads: [{ id: 'sig-01', models: { fit: ['holtWinters'] }, example: { data: { builtin: 'tslm' }, models: { fit: 'holtWinters' }, values: { 'options.nAhead': 12, 'options.predictionInterval': true, 'options.level': 0.95 } } }],
};
