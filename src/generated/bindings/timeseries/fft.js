// rStats.js fft (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'fft',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Discrete Fourier transform", ja: "離散 Fourier 変換" },
  terms: { en: ["Fourier transform", "FFT", "frequency domain", "spectral analysis", "signal processing"], ja: ["Fourier変換", "FFT", "周波数領域", "スペクトル解析", "信号処理"] },
  overloads: [{ id: 'sig-01', columns: { z: 'values' }, example: { data: { builtin: 'arima' }, columns: { z: 'Value' } } }],
};
