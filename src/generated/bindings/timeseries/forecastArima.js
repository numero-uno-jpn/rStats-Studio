// rStats.js forecastArima (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'forecastArima',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Fit a forecast-package ARIMA model", ja: "forecast パッケージの ARIMA モデルの当てはめ" },
  terms: { en: ["forecast Arima", "ARIMA", "Box Jenkins", "drift", "Box Cox transformation", "forecast"], ja: ["forecast Arima", "ARIMA", "Box–Jenkins", "ドリフト", "Box–Cox変換", "forecast"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, hidden: ['options.xreg'], example: { data: { builtin: 'arima' }, columns: { y: 'Value' }, values: { 'options.order': [1, 1, 1], 'options.seasonal': [0, 0, 0], 'options.frequency': 12, 'options.includeDrift': true, 'options.method': 'ML' } } }],
};
