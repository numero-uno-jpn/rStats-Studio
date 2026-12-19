// rStats.js polrVcov (rstats-ui metadata: regression-1.json).
export default {
  fn: 'polrVcov',
  area: 'regression',
  category: 'models',
  title: { en: "Coefficient covariance of an ordinal regression model", ja: "順序回帰モデル係数の共分散" },
  terms: { en: ["ordinal regression", "coefficient covariance", "variance covariance matrix", "cut points"], ja: ["順序回帰", "係数共分散", "分散共分散行列", "閾値"] },
  overloads: [{ id: 'sig-01', models: { fit: ['polr'] }, example: { data: { sample: 'student-performance' }, models: { fit: 'polr' } } }],
};
