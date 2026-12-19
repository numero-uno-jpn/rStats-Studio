// rStats.js boxTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'boxTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Box–Pierce and Ljung–Box tests", ja: "Box–Pierce 検定と Ljung–Box 検定" },
  terms: { en: ["Box Pierce", "Ljung Box", "white noise", "autocorrelation test", "residual diagnostics"], ja: ["Box–Pierce", "Ljung–Box", "白色雑音", "自己相関検定", "残差診断"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'arima' }, columns: { x: 'Value' }, values: { 'options.lag': 12, 'options.type': 'Ljung-Box', 'options.fitdf': 0 } } }],
};
