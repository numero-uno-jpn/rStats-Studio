// rStats.js splineOrder (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'splineOrder',
  area: 'smoothing',
  category: 'models',
  title: { en: "Order of a spline object", ja: "スプラインオブジェクトの次数" },
  terms: { en: ["spline order", "degree", "cubic spline", "B-spline", "splines"], ja: ["スプライン次数", "次数", "三次スプライン", "Bスプライン", "splines"] },
  overloads: [{ id: 'sig-01', models: { s: ['interpSpline', 'periodicSpline', 'backSpline', 'polySpline'] }, example: { data: { dataset: 'periodic-spline-cycle' }, models: { s: 'periodicSpline' } } }],
};
