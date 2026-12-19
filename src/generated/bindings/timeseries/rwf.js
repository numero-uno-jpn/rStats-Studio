// rStats.js rwf (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'rwf',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Random-walk forecast with optional drift", ja: "ドリフト付きランダムウォーク予測" },
  terms: { en: ["random walk forecast", "drift", "naive forecast", "prediction intervals", "forecast"], ja: ["ランダムウォーク予測", "ドリフト", "ナイーブ予測", "予測区間", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'arima' }, columns: { y: 'Value' }, values: { 'options.h': 12, 'options.drift': true, 'options.level': [80, 95], 'options.lag': 1 } } }],
};
