// rStats.js spectrum (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'spectrum',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Spectral density estimation", ja: "スペクトル密度推定" },
  terms: { en: ["spectral analysis", "periodogram", "autoregressive spectrum", "frequency domain", "time series"], ja: ["スペクトル解析", "ピリオドグラム", "自己回帰スペクトル", "周波数領域", "時系列"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'series', transpose: true } }, hidden: ['options.kernel'], example: { data: { builtin: 'spectrum' }, columns: { x: ['Signal A', 'Signal B'] }, values: { 'options.method': 'pgram', 'options.spans': [3, 5], 'options.frequency': 12, 'options.taper': 0.1, 'options.detrend': true } } }],
};
