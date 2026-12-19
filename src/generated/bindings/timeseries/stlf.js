// rStats.js stlf (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'stlf',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "STL-based time-series forecast", ja: "STL ベース時系列予測" },
  terms: { en: ["STL forecast", "seasonal adjustment", "ETS forecast", "prediction intervals", "forecast"], ja: ["STL予測", "季節調整", "ETS予測", "予測区間", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'tslm' }, columns: { y: 'Value' }, values: { 'options.frequency': 12, 'options.h': 12, 'options.level': [80, 95] } } }],
};
