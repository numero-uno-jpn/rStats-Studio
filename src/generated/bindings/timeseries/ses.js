// rStats.js ses (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'ses',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Simple exponential smoothing forecast", ja: "単純指数平滑予測" },
  terms: { en: ["simple exponential smoothing", "SES", "level smoothing", "forecast", "prediction intervals"], ja: ["単純指数平滑", "SES", "水準平滑", "予測", "予測区間"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'arima' }, columns: { y: 'Value' }, values: { 'options.h': 12, 'options.level': [80, 95], 'options.initial': 'simple' } } }],
};
