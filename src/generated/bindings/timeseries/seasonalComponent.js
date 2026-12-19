// rStats.js seasonalComponent (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'seasonalComponent',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Seasonal component of an MSTL decomposition", ja: "MSTL 分解の季節成分" },
  terms: { en: ["MSTL", "seasonal component", "seasonality", "decomposition", "forecast"], ja: ["MSTL", "季節成分", "季節性", "分解", "forecast"] },
  overloads: [{ id: 'sig-01', models: { dec: ['mstl'] }, example: { data: { builtin: 'tslm' }, models: { dec: 'mstl' } } }],
};
