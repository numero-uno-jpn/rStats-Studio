// rStats.js naInterp (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'naInterp',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Interpolate missing values in a time series", ja: "時系列の欠測値補間" },
  terms: { en: ["missing values", "time-series interpolation", "linear interpolation", "seasonal adjustment", "forecast"], ja: ["欠測値", "時系列補間", "線形補間", "季節調整", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-seasonal-gaps' }, columns: { x: 'value' }, values: { 'options.frequency': 12 } } }],
};
