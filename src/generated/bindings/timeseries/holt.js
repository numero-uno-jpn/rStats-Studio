// rStats.js holt (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'holt',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Holt's linear trend forecasting method", ja: "Holt の線形トレンド予測法" },
  terms: { en: ["Holt method", "linear trend", "exponential smoothing", "damped trend", "forecast"], ja: ["Holt法", "線形トレンド", "指数平滑", "減衰トレンド", "forecast"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'arima' }, columns: { y: 'Value' }, values: { 'options.h': 12, 'options.level': [80, 95], 'options.damped': true, 'options.exponential': false, 'options.initial': 'simple' } } }],
};
