// rStats.js invBoxCox (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'invBoxCox',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Inverse Box–Cox transformation", ja: "Box–Cox 逆変換" },
  terms: { en: ["inverse Box Cox", "back transformation", "bias adjustment", "forecast variance", "power transformation"], ja: ["Box–Cox逆変換", "逆変換", "バイアス調整", "予測分散", "べき変換"] },
  overloads: [{ id: 'sig-01', columns: { z: 'values', 'options.fvar': 'values' }, example: { data: { dataset: 'log-transformed-level-series' }, columns: { z: 'log_value' }, values: { lambda: 0 } } }],
};
