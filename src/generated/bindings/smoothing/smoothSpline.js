// rStats.js smoothSpline (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'smoothSpline',
  area: 'smoothing',
  category: 'smoothing',
  title: { en: "Cubic smoothing spline", ja: "三次平滑化スプライン" },
  terms: { en: ["smoothing spline", "generalized cross-validation", "effective degrees of freedom", "lambda", "spar", "splines"], ja: ["平滑化スプライン", "一般化交差検証", "有効自由度", "λ", "spar", "splines"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values', 'options.w': 'values' } }],
};
