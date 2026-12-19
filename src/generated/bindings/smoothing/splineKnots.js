// rStats.js splineKnots (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'splineKnots',
  area: 'smoothing',
  category: 'models',
  title: { en: "Knots of a spline object", ja: "スプラインオブジェクトのノット" },
  terms: { en: ["spline knots", "knot sequence", "B-spline", "interpolation spline", "splines"], ja: ["スプラインノット", "ノット列", "Bスプライン", "補間スプライン", "splines"] },
  overloads: [{ id: 'sig-01', models: { s: ['interpSpline', 'periodicSpline', 'backSpline', 'polySpline'] }, example: { data: { dataset: 'periodic-spline-cycle' }, models: { s: 'periodicSpline' } } }],
};
