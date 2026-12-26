// rStats.js trendcycle (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'trendcycle',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Trend-cycle component of an MSTL decomposition", ja: "MSTL 分解のトレンド・サイクル成分" },
  terms: { en: ["MSTL", "trend cycle", "trend component", "seasonal decomposition", "forecast"], ja: ["MSTL", "トレンド・サイクル", "トレンド成分", "季節分解", "forecast"] },
  overloads: [{ id: 'sig-01', models: { dec: ['mstl'] }, example: { data: { builtin: 'tslm' }, models: { dec: 'mstl' } } }],
};
