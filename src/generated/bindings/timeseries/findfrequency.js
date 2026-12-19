// rStats.js findfrequency (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'findfrequency',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Dominant period of a time series", ja: "時系列の卓越周期" },
  terms: { en: ["dominant period", "frequency detection", "spectral peak", "seasonality", "forecast"], ja: ["卓越周期", "周期検出", "スペクトルピーク", "季節性", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'tslm' }, columns: { x: 'Value' } } }],
};
