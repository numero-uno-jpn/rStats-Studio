// rStats.js whiteTest (rstats-ui metadata: timeseries-2.json).
export default {
  fn: 'whiteTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: 'White test for neglected nonlinearity', ja: '無視された非線形性の White 検定' },
  terms: {
    en: ['White test', 'neural network test', 'nonlinearity', 'time series', 'autoregressive lags'],
    ja: ['White検定', 'ニューラルネットワーク検定', '非線形性', '時系列', '自己回帰ラグ'],
  },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { x: 'residual' }, values: { 'options.lag': 2, 'options.q': 10, 'options.qstar': 2, 'options.scale': true, 'options.seed': 20261219 } } }],
};
