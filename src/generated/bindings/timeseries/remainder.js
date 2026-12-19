// rStats.js remainder (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'remainder',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Remainder component of an MSTL decomposition", ja: "MSTL 分解の残差成分" },
  terms: { en: ["MSTL", "remainder", "seasonal decomposition", "trend residual", "forecast"], ja: ["MSTL", "残差成分", "季節分解", "トレンド残差", "forecast"] },
  overloads: [{ id: 'sig-01', models: { dec: ['mstl'] }, example: { data: { builtin: 'tslm' }, models: { dec: 'mstl' } } }],
};
