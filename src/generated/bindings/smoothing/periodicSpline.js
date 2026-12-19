// rStats.js periodicSpline (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'periodicSpline',
  area: 'smoothing',
  category: 'models',
  title: { en: "Periodic interpolation spline", ja: "周期補間スプライン" },
  terms: { en: ["periodic spline", "cyclic interpolation", "B-spline", "periodic boundary", "splines"], ja: ["周期スプライン", "循環補間", "Bスプライン", "周期境界", "splines"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'periodic-spline-cycle' }, columns: { x: 'x', y: 'y' }, values: { 'options.period': 8 } } }],
};
