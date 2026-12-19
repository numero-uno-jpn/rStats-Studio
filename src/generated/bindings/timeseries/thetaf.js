// rStats.js thetaf (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'thetaf',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Theta-method forecast", ja: "Theta 法予測" },
  terms: { en: ["Theta method", "SES", "linear trend", "seasonality test", "forecast"], ja: ["Theta法", "SES", "線形トレンド", "季節性検定", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'tslm' }, columns: { y: 'Value' }, values: { 'options.frequency': 12, 'options.h': 12, 'options.level': [80, 95] } } }],
};
