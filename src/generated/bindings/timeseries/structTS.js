// rStats.js structTS (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'structTS',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Basic structural time-series model", ja: "基本構造時系列モデル" },
  terms: { en: ["structural time series", "local level", "local linear trend", "seasonal component", "Kalman filter"], ja: ["構造時系列", "局所水準", "局所線形トレンド", "季節成分", "Kalmanフィルター"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'tslm' }, columns: { x: 'Value' }, values: { 'options.type': 'BSM', 'options.frequency': 12 } } }],
};
