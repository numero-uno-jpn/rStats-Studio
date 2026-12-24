// rStats.js arima0 (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'arima0',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "ARIMA model by fast exact recursions", ja: "高速再帰による ARIMA モデル" },
  terms: { en: ["ARIMA", "exact likelihood", "fast recursions", "time series", "autoregressive integrated moving average"], ja: ["ARIMA", "正確尤度", "高速再帰", "時系列", "自己回帰和分移動平均"] },
  fits: true,
  overloads: [{ id: 'sig-01', more: ['options.delta'], columns: { x: 'values' }, example: { data: { builtin: 'arima' }, columns: { x: 'Value' }, values: { 'options.order': [1, 1, 1], 'options.frequency': 12, 'options.includeMean': false, 'options.delta': 0.01 } } }],
};
