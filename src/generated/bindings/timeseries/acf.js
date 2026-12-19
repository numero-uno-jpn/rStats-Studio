// rStats.js acf (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'acf',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Autocorrelation and partial autocorrelation", ja: "自己相関と偏自己相関" },
  terms: { en: ["autocorrelation", "autocovariance", "partial autocorrelation", "ACF", "PACF", "time series"], ja: ["自己相関", "自己共分散", "偏自己相関", "ACF", "PACF", "時系列"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { sample: 'air-quality-timeseries' }, columns: { input: 'T' }, values: { 'options.type': 'correlation', 'options.lagMax': 48 } } }],
};
