// rStats.js backSpline (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'backSpline',
  area: 'smoothing',
  category: 'models',
  title: { en: "Inverse of a monotone interpolation spline", ja: "単調補間スプラインの逆関数" },
  terms: { en: ["inverse spline", "monotone interpolation", "back spline", "cubic Hermite", "splines"], ja: ["逆スプライン", "単調補間", "back spline", "三次Hermite", "splines"] },
  fits: true,
  overloads: [{ id: 'sig-01', models: { s: ['interpSpline', 'periodicSpline'] }, example: { data: { dataset: 'self-start-logistic' }, models: { s: 'interpSpline' } } }],
};
