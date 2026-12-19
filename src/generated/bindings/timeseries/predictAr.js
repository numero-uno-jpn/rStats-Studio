// rStats.js predictAr (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'predictAr',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Predictions from an autoregressive model", ja: "自己回帰モデルの予測" },
  terms: { en: ["AR model", "autoregressive forecast", "prediction standard errors", "Yule Walker", "time series"], ja: ["ARモデル", "自己回帰予測", "予測標準誤差", "Yule–Walker", "時系列"] },
  overloads: [{ id: 'sig-01', models: { fit: ['ar'] }, example: { data: { builtin: 'arima' }, models: { fit: 'ar' }, values: { nAhead: 12 } } }],
};
