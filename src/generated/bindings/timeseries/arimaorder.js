// rStats.js arimaorder (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'arimaorder',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Orders of a fitted ARIMA model", ja: "当てはめ済み ARIMA モデルの次数" },
  terms: { en: ["ARIMA order", "p d q", "seasonal order", "model extraction", "forecast"], ja: ["ARIMA次数", "p d q", "季節次数", "モデル抽出", "forecast"] },
  overloads: [{ id: 'sig-01', models: { fit: ['arima', 'arima0', 'autoArima'] }, example: { data: { builtin: 'arima' }, models: { fit: 'arima' } } }],
};
