// rStats.js cpgram (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'cpgram',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Cumulative periodogram with a white-noise reference band", ja: "白色雑音の基準帯付き累積ピリオドグラム" },
  terms: { en: ["cumulative periodogram", "white noise", "Kolmogorov Smirnov band", "spectral analysis", "R cpgram"], ja: ["累積ピリオドグラム", "白色雑音", "Kolmogorov–Smirnov帯", "スペクトル解析", "R cpgram"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'air-quality-timeseries' }, columns: { x: 'T' }, values: { 'options.frequency': 24, 'options.taper': 0.1 } } }],
};
