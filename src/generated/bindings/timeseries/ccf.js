// rStats.js ccf (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'ccf',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Cross-correlation and cross-covariance", ja: "相互相関と相互共分散" },
  terms: { en: ["cross correlation", "cross covariance", "CCF", "lagged association", "time series"], ja: ["相互相関", "相互共分散", "CCF", "ラグ関連", "時系列"] },
  overloads: [{ id: 'sig-01', columns: { xInput: 'values', yInput: 'values' }, example: { data: { sample: 'air-quality-timeseries' }, columns: { xInput: 'T', yInput: 'RH' }, values: { 'options.type': 'correlation', 'options.lagMax': 48, 'options.demean': true, 'options.ci': 0.95 } } }],
};
