// rStats.js checkresiduals (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'checkresiduals',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Ljung–Box test of time-series residuals", ja: "時系列残差の Ljung–Box 検定" },
  terms: { en: ["Ljung Box", "residual diagnostics", "white noise", "forecast", "model degrees of freedom"], ja: ["Ljung–Box", "残差診断", "白色雑音", "forecast", "モデル自由度"] },
  overloads: [{ id: 'sig-01', columns: { residuals: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { residuals: 'residual' }, values: { 'options.frequency': 12, 'options.df': 0 } } }],
};
