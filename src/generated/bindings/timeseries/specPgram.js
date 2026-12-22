// rStats.js specPgram (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'specPgram',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Smoothed periodogram and spectral coherence", ja: "平滑化ピリオドグラムとスペクトル・コヒーレンス" },
  terms: { en: ["periodogram", "spectral density", "coherence", "phase", "Daniell smoother", "frequency domain"], ja: ["ピリオドグラム", "スペクトル密度", "コヒーレンス", "位相", "Daniell平滑", "周波数領域"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'series', transpose: true } }, hidden: ['options.kernel'], example: { data: { builtin: 'spectrum' }, columns: { x: ['Signal A', 'Signal B'] }, values: { 'options.spans': [3, 5], 'options.frequency': 12, 'options.taper': 0.1, 'options.detrend': true } } }],
};
