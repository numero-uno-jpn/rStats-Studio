// rStats.js specAr (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'specAr',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Spectral density from an autoregressive model", ja: "自己回帰モデルによるスペクトル密度" },
  terms: { en: ["AR spectrum", "spectral density", "autoregressive spectrum", "Yule Walker", "frequency domain"], ja: ["ARスペクトル", "スペクトル密度", "自己回帰スペクトル", "Yule–Walker", "周波数領域"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'arima' }, columns: { x: 'Value' }, values: { 'options.frequency': 12, 'options.nFreq': 256, 'options.order': 8, 'options.method': 'burg' } } }],
};
