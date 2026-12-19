// rStats.js stl (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'stl',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Seasonal-trend decomposition by LOESS", ja: "LOESS による季節・トレンド分解" },
  terms: { en: ["STL decomposition", "LOESS", "seasonal component", "trend", "remainder", "robust decomposition"], ja: ["STL分解", "LOESS", "季節成分", "トレンド", "残差", "ロバスト分解"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'tslm' }, columns: { x: 'Value' }, values: { 'options.frequency': 12, 'options.sWindow': 'periodic', 'options.robust': true } } }],
};
