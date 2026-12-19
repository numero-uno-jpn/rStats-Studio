// rStats.js diffinv (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'diffinv',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Inverse of differencing", ja: "差分の逆変換" },
  terms: { en: ["inverse differencing", "cumulative sums", "lag", "integrated series", "time series"], ja: ["差分の逆変換", "累積和", "ラグ", "積分系列", "時系列"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'simple-first-differences' }, columns: { x: 'difference' }, values: { 'options.lag': 1, 'options.differences': 1, 'options.xi': [10] } } }],
};
