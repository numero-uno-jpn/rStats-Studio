// rStats.js ns (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'ns',
  area: 'smoothing',
  category: 'models',
  title: { en: "Natural cubic spline basis matrix", ja: "自然三次スプライン基底行列" },
  terms: { en: ["natural spline", "cubic spline basis", "linear extrapolation", "regression splines", "splines"], ja: ["自然スプライン", "三次スプライン基底", "線形外挿", "回帰スプライン", "splines"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { x: 'dose' }, values: { 'options.df': 5, 'options.intercept': false } } }],
};
