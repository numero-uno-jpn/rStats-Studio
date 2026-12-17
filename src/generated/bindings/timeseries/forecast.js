// rStats.js forecast (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'forecast',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Forecast from a time series", ja: "時系列からの予測" },
  terms: { en: ["forecast", "prediction intervals", "time series", "seasonality", "forecast horizon"], ja: ["予測", "予測区間", "時系列", "季節性", "予測期間"] },
  overloads: [{ id: 'sig-01', columns: { object: 'values' } }],
};
