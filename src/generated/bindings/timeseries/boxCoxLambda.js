// rStats.js boxCoxLambda (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'boxCoxLambda',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Select a Box–Cox transformation parameter", ja: "Box–Cox 変換パラメータの選択" },
  terms: { en: ["Box Cox lambda", "Guerrero method", "profile likelihood", "variance stabilization", "forecast"], ja: ["Box–Coxのλ", "Guerrero法", "プロファイル尤度", "分散安定化", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'arima' }, columns: { x: 'Value' }, values: { 'options.method': 'guerrero', 'options.frequency': 12 } } }],
};
