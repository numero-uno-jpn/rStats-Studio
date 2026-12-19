// rStats.js decompose (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'decompose',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Classical seasonal time-series decomposition", ja: "古典的季節時系列分解" },
  terms: { en: ["seasonal decomposition", "trend", "seasonal component", "remainder", "moving average"], ja: ["季節分解", "トレンド", "季節成分", "残差", "移動平均"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'tslm' }, columns: { x: 'Value' }, values: { 'options.frequency': 12, 'options.type': 'additive' } } }],
};
