// rStats.js runsTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'runsTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Wald–Wolfowitz runs test", ja: "Wald–Wolfowitz 連検定" },
  terms: { en: ["runs test", "Wald Wolfowitz", "randomness", "two-valued sequence", "independence"], ja: ["連検定", "Wald–Wolfowitz", "ランダム性", "二値系列", "独立性"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-residual-signs' }, columns: { x: 'positive' }, values: { 'options.alternative': 'two.sided' } } }],
};
