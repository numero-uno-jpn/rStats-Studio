// rStats.js tslm (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'tslm',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Linear regression with trend and seasonal indicators", ja: "トレンド・季節指標を用いた線形回帰" },
  terms: { en: ["time-series linear model", "trend", "seasonal dummies", "regression", "forecast"], ja: ["時系列線形モデル", "トレンド", "季節ダミー", "回帰", "forecast"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'tslm' }, columns: { y: 'Value' }, values: { 'options.frequency': 12, 'options.trend': true, 'options.season': true } } }],
};
