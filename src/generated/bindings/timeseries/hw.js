// rStats.js hw (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'hw',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Holt–Winters seasonal forecasting method", ja: "Holt–Winters 季節予測法" },
  terms: { en: ["Holt Winters", "seasonal forecasting", "exponential smoothing", "additive seasonality", "multiplicative seasonality", "forecast"], ja: ["Holt–Winters", "季節予測", "指数平滑", "加法季節性", "乗法季節性", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'tslm' }, columns: { y: 'Value' }, values: { 'options.frequency': 12, 'options.h': 12, 'options.level': [80, 95], 'options.seasonal': 'additive', 'options.damped': false, 'options.initial': 'simple' } } }],
};
