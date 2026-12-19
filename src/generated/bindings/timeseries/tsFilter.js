// rStats.js tsFilter (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'tsFilter',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Linear filtering of a time series", ja: "時系列の線形フィルタリング" },
  terms: { en: ["time-series filter", "convolution", "recursive filter", "moving average", "signal processing"], ja: ["時系列フィルター", "畳み込み", "再帰フィルター", "移動平均", "信号処理"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { x: 'residual' }, values: { f: [0.25, 0.5, 0.25], 'options.method': 'convolution', 'options.sides': 2, 'options.circular': false } } }],
};
