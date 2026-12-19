// rStats.js ma (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'ma',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Moving-average smoothing", ja: "移動平均平滑化" },
  terms: { en: ["moving average", "smoothing", "trend extraction", "time series", "forecast"], ja: ["移動平均", "平滑化", "トレンド抽出", "時系列", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'air-quality-timeseries' }, columns: { x: 'T' }, values: { order: 24, 'options.centre': true } } }],
};
