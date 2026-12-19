// rStats.js forecastFromArima (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'forecastFromArima',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Forecast from a forecast-ARIMA model", ja: "forecast ARIMA モデルからの予測" },
  terms: { en: ["ARIMA forecast", "prediction intervals", "forecast horizon", "Box Cox", "forecast package"], ja: ["ARIMA予測", "予測区間", "予測期間", "Box–Cox", "forecastパッケージ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['forecastArima'] }, example: { data: { builtin: 'arima' }, models: { fit: 'forecastArima' }, values: { 'options.h': 12, 'options.level': [80, 95] } } }],
};
