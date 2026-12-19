// rStats.js bs (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'bs',
  area: 'smoothing',
  category: 'models',
  title: { en: "B-spline basis matrix", ja: "B スプライン基底行列" },
  terms: { en: ["B-spline basis", "piecewise polynomial", "regression splines", "knots", "splines"], ja: ["Bスプライン基底", "区分多項式", "回帰スプライン", "ノット", "splines"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { x: 'dose' }, values: { 'options.df': 6, 'options.degree': 3, 'options.intercept': true } } }],
};
