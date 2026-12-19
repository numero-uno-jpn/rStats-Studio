// rStats.js polySpline (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'polySpline',
  area: 'smoothing',
  category: 'models',
  title: { en: "Convert a spline to piecewise-polynomial form", ja: "スプラインを区分多項式形式に変換" },
  terms: { en: ["piecewise polynomial", "spline conversion", "polynomial pieces", "splines", "ppoly"], ja: ["区分多項式", "スプライン変換", "多項式片", "splines", "ppoly"] },
  fits: true,
  overloads: [{ id: 'sig-01', models: { s: ['interpSpline', 'periodicSpline', 'backSpline'] }, example: { data: { dataset: 'periodic-spline-cycle' }, models: { s: 'periodicSpline' } } }],
};
