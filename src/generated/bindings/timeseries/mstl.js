// rStats.js mstl (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'mstl',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Multiple seasonal-trend decomposition", ja: "複数季節トレンド分解" },
  terms: { en: ["MSTL", "multiple seasonality", "seasonal decomposition", "trend", "remainder", "forecast"], ja: ["MSTL", "複数季節性", "季節分解", "トレンド", "残差", "forecast"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'tslm' }, columns: { x: 'Value' }, values: { 'options.frequency': 12, 'options.sWindow': 'periodic', 'options.robust': false } } }],
};
