// rStats.js terasvirtaTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'terasvirtaTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Teraesvirta test for neglected nonlinearity", ja: "非考慮非線形性の Teraesvirta 検定" },
  terms: { en: ["Teraesvirta test", "nonlinearity", "neural network test", "time series", "autoregressive lags"], ja: ["Teraesvirta検定", "非線形性", "ニューラルネットワーク検定", "時系列", "自己回帰ラグ"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { x: 'residual' }, values: { 'options.lag': 2 } } }],
};
