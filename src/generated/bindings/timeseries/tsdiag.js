// rStats.js tsdiag (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'tsdiag',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Diagnostic statistics for an ARIMA or structural time-series fit", ja: "ARIMA・構造時系列モデルの診断統計量" },
  terms: { en: ["time-series diagnostics", "standardized residuals", "ACF", "Ljung Box", "ARIMA", "StructTS"], ja: ["時系列診断", "標準化残差", "ACF", "Ljung–Box", "ARIMA", "StructTS"] },
  overloads: [{ id: 'sig-01', models: { fit: ['structTS', 'arima', 'arima0'] }, example: { data: { builtin: 'arima' }, models: { fit: 'arima' }, values: { 'options.gofLag': 12 } } }],
};
