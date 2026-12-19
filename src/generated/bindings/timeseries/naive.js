// rStats.js naive (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'naive',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Naive time-series forecast", ja: "ナイーブ時系列予測" },
  terms: { en: ["naive forecast", "random walk", "last observation", "prediction intervals", "forecast"], ja: ["ナイーブ予測", "ランダムウォーク", "最終観測値", "予測区間", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'arima' }, columns: { y: 'Value' }, values: { 'options.h': 12, 'options.level': [80, 95] } } }],
};
