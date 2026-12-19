// rStats.js convolve (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'convolve',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Convolution and correlation of sequences", ja: "数列の畳み込みと相関" },
  terms: { en: ["convolution", "circular correlation", "linear convolution", "filter", "signal processing"], ja: ["畳み込み", "循環相関", "線形畳み込み", "フィルター", "信号処理"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { x: 'residual', y: 'residual' }, values: { 'options.conj': true, 'options.type': 'circular' } } }],
};
