// rStats.js polrSummary (rstats-ui metadata: regression-1.json).
export default {
  fn: 'polrSummary',
  area: 'regression',
  category: 'models',
  title: { en: "Summary of an ordinal regression model", ja: "順序回帰モデルの要約" },
  terms: { en: ["ordinal regression", "model summary", "slope estimates", "thresholds", "standard errors"], ja: ["順序回帰", "モデル要約", "傾き推定", "閾値", "標準誤差"] },
  overloads: [{ id: 'sig-01', models: { fit: ['polr'] }, example: { data: { sample: 'student-performance' }, models: { fit: 'polr' } } }],
};
