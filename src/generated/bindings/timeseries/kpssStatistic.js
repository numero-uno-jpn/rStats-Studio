// rStats.js kpssStatistic (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'kpssStatistic',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "KPSS stationarity statistic", ja: "KPSS 定常性統計量" },
  terms: { en: ["KPSS", "stationarity", "level stationarity", "trend stationarity", "long-run variance"], ja: ["KPSS", "定常性", "レベル定常", "トレンド定常", "長期分散"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-white-noise-residuals' }, columns: { x: 'residual' }, values: { type: 'level', lag: 4 } } }],
};
