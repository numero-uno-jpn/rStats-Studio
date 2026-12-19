// rStats.js kpssTest (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'kpssTest',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "KPSS test for stationarity", ja: "KPSS 定常性検定" },
  terms: { en: ["KPSS test", "stationarity", "unit root", "level", "trend"], ja: ["KPSS検定", "定常性", "単位根", "レベル", "トレンド"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { x: 'residual' }, values: { 'options.null': 'Level', 'options.lshort': true } } }],
};
