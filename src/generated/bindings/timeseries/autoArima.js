// rStats.js autoArima (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'autoArima',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Automatic ARIMA model selection", ja: "自動 ARIMA モデル選択" },
  terms: { en: ["auto.arima", "automatic forecasting", "AICc", "differencing", "seasonal ARIMA", "forecast"], ja: ["auto.arima", "自動予測", "AICc", "差分", "季節ARIMA", "forecast"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, hidden: ['options.xreg'], example: { data: { builtin: 'arima' }, columns: { y: 'Value' }, values: { 'options.frequency': 12, 'options.seasonal': false, 'options.stepwise': true, 'options.nmodels': 50 } } }],
};
