// rStats.js meanf (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'meanf',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Mean forecast", ja: "平均予測" },
  terms: { en: ["mean forecast", "baseline forecast", "prediction intervals", "time series", "forecast"], ja: ["平均予測", "ベースライン予測", "予測区間", "時系列", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'arima' }, columns: { y: 'Value' }, values: { 'options.h': 12, 'options.level': [80, 95] } } }],
};
