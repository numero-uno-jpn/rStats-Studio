// rStats.js ndiffs (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'ndiffs',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Number of differences for stationarity", ja: "定常性のための差分回数" },
  terms: { en: ["differencing", "unit root", "stationarity", "ADF", "KPSS", "forecast"], ja: ["差分", "単位根", "定常性", "ADF", "KPSS", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'arima' }, columns: { x: 'Value' }, values: { 'options.alpha': 0.05, 'options.test': 'kpss', 'options.type': 'trend', 'options.maxD': 2 } } }],
};
