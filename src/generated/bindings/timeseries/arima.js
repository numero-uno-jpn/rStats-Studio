// rStats.js arima (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'arima',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "ARIMA model by maximum likelihood", ja: "最尤法による ARIMA モデル" },
  terms: { en: ["ARIMA", "Box Jenkins", "maximum likelihood", "Kalman filter", "seasonal time series"], ja: ["ARIMA", "Box–Jenkins", "最尤法", "Kalmanフィルター", "季節時系列"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { xIn: 'values' }, hidden: ['options.xreg'] }],
};
