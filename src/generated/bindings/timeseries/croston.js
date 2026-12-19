// rStats.js croston (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'croston',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Croston forecasting method for intermittent demand", ja: "間欠需要の Croston 予測法" },
  terms: { en: ["Croston", "intermittent demand", "sparse demand", "SBA", "SBJ", "forecast"], ja: ["Croston", "間欠需要", "疎な需要", "SBA", "SBJ", "forecast"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'croston' }, columns: { y: 'Demand' }, values: { 'options.h': 12, 'options.alpha': 0.1, 'options.type': 'sba' } } }],
};
