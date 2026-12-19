// rStats.js ppTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'ppTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Phillips–Perron unit-root test", ja: "Phillips–Perron 単位根検定" },
  terms: { en: ["Phillips Perron", "unit root", "stationarity", "nonparametric correction", "time series"], ja: ["Phillips–Perron", "単位根", "定常性", "ノンパラメトリック補正", "時系列"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'arima' }, columns: { x: 'Value' }, values: { 'options.alternative': 'stationary', 'options.type': 'Z(alpha)', 'options.lshort': true } } }],
};
