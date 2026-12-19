// rStats.js tsSmooth (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'tsSmooth',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Smoothed states from a structural time-series model", ja: "構造時系列モデルの平滑化状態" },
  terms: { en: ["structural time series", "Kalman smoother", "smoothed states", "local level", "seasonal component"], ja: ["構造時系列", "Kalman平滑化", "平滑化状態", "局所水準", "季節成分"] },
  overloads: [{ id: 'sig-01', models: { fit: ['structTS'] }, example: { data: { builtin: 'tslm' }, models: { fit: 'structTS' } } }],
};
