// rStats.js nsdiffs (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'nsdiffs',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Number of seasonal differences", ja: "季節差分の回数" },
  terms: { en: ["seasonal differencing", "seasonal unit root", "OCSB", "seasonal strength", "forecast"], ja: ["季節差分", "季節単位根", "OCSB", "季節強度", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'tslm' }, columns: { x: 'Value' }, values: { 'options.frequency': 12, 'options.test': 'ocsb', 'options.maxD': 1 } } }],
};
