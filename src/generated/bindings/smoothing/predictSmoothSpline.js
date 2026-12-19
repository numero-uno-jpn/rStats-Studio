// rStats.js predictSmoothSpline (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'predictSmoothSpline',
  area: 'smoothing',
  category: 'models',
  title: { en: "Predictions from a smoothing spline", ja: "平滑化スプラインの予測" },
  terms: { en: ["smoothing spline", "prediction", "derivatives", "effective degrees of freedom", "splines"], ja: ["平滑化スプライン", "予測", "導関数", "有効自由度", "splines"] },
  overloads: [{ id: 'sig-01', models: { fit: ['smoothSpline'] }, columns: { x: 'values' }, example: { data: { dataset: 'self-start-logistic' }, models: { fit: 'smoothSpline' }, columns: { x: 'dose' } } }],
};
