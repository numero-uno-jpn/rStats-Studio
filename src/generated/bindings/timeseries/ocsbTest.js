// rStats.js ocsbTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'ocsbTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "OCSB test for a seasonal unit root", ja: "季節単位根の OCSB 検定" },
  terms: { en: ["OCSB test", "seasonal unit root", "seasonal differencing", "lag selection", "forecast"], ja: ["OCSB検定", "季節単位根", "季節差分", "ラグ選択", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'tslm' }, columns: { x: 'Value' }, values: { 'options.frequency': 12, 'options.maxlag': 3, 'options.lagMethod': 'AICc' } } }],
};
