// rStats.js ets (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'ets',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Exponential smoothing state-space model", ja: "指数平滑状態空間モデル" },
  terms: { en: ["ETS", "exponential smoothing", "state space", "AICc", "seasonal forecasting", "forecast"], ja: ["ETS", "指数平滑", "状態空間", "AICc", "季節予測", "forecast"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'tslm' }, columns: { y: 'Value' }, values: { 'options.frequency': 12, 'options.model': 'ZZZ', 'options.ic': 'aicc' } } }],
};
