// rStats.js splineDesign (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'splineDesign',
  area: 'smoothing',
  category: 'models',
  title: { en: "B-spline design matrix", ja: "B スプライン計画行列" },
  terms: { en: ["B-spline design", "basis matrix", "knots", "derivatives", "splines"], ja: ["Bスプライン計画行列", "基底行列", "ノット", "導関数", "splines"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'periodic-spline-cycle' }, columns: { x: 'x' }, values: { knots: [0, 0, 0, 0, 2, 4, 6, 8, 8, 8, 8], 'options.ord': 4 } } }],
};
