// rStats.js predictArima (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'predictArima',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Predictions from an ARIMA model", ja: "ARIMA モデルの予測" },
  terms: { en: ["ARIMA forecast", "Kalman filter", "prediction standard errors", "future regressors", "time series"], ja: ["ARIMA予測", "Kalmanフィルター", "予測標準誤差", "将来説明変数", "時系列"] },
  overloads: [{ id: 'sig-01', models: { fit: ['arima'] }, example: { data: { builtin: 'arima' }, models: { fit: 'arima' }, values: { nAhead: 12 } } }],
};
