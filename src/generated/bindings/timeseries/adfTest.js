// rStats.js adfTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'adfTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Augmented Dickey–Fuller unit-root test", ja: "拡張 Dickey–Fuller 単位根検定" },
  terms: { en: ["ADF test", "unit root", "stationarity", "Dickey Fuller", "time series"], ja: ["ADF検定", "単位根", "定常性", "Dickey–Fuller", "時系列"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'arima' }, columns: { x: 'Value' }, values: { 'options.k': 3 } } }],
};
