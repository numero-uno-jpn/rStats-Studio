// rStats.js boxCox (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'boxCox',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Box–Cox transformation", ja: "Box–Cox 変換" },
  terms: { en: ["Box Cox transformation", "power transform", "variance stabilization", "lambda", "forecast"], ja: ["Box–Cox変換", "べき変換", "分散安定化", "λ", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'arima' }, columns: { x: 'Value' }, values: { lambda: 0 } } }],
};
