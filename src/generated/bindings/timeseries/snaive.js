// rStats.js snaive (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'snaive',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Seasonal naive forecast", ja: "季節ナイーブ予測" },
  terms: { en: ["seasonal naive", "seasonal random walk", "seasonal period", "forecast", "prediction intervals"], ja: ["季節ナイーブ", "季節ランダムウォーク", "季節周期", "予測", "予測区間"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' } }],
};
