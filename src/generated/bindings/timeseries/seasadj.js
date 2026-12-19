// rStats.js seasadj (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'seasadj',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Seasonally adjusted series from a decomposition", ja: "分解結果からの季節調整系列" },
  terms: { en: ["seasonally adjusted", "MSTL", "STL", "seasonal component", "forecast"], ja: ["季節調整系列", "MSTL", "STL", "季節成分", "forecast"] },
  overloads: [{ id: 'sig-01', models: { dec: ['mstl', 'stl'] }, example: { data: { builtin: 'tslm' }, models: { dec: 'mstl' } } }],
};
