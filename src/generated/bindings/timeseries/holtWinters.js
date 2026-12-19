// rStats.js holtWinters (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'holtWinters',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Holt–Winters exponential smoothing", ja: "Holt–Winters 指数平滑法" },
  terms: { en: ["Holt Winters", "seasonal smoothing", "additive seasonality", "multiplicative seasonality", "forecast"], ja: ["Holt–Winters", "季節平滑", "加法季節性", "乗法季節性", "forecast"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'tslm' }, columns: { x: 'Value' }, values: { 'options.frequency': 12, 'options.seasonal': 'additive', 'options.startPeriods': 2 } } }],
};
