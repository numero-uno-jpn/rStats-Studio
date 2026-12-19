// rStats.js pacf (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'pacf',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Partial autocorrelation function", ja: "偏自己相関関数" },
  terms: { en: ["partial autocorrelation", "PACF", "Durbin Levinson", "time series", "lag dependence"], ja: ["偏自己相関", "PACF", "Durbin–Levinson", "時系列", "ラグ依存"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { input: 'residual' }, values: { 'options.lagMax': 12 } } }],
};
