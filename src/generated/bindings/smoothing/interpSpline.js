// rStats.js interpSpline (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'interpSpline',
  area: 'smoothing',
  category: 'models',
  title: { en: "Natural cubic interpolation spline", ja: "自然三次補間スプライン" },
  terms: { en: ["cubic interpolation spline", "natural spline", "interpolation", "second derivative", "splines"], ja: ["三次補間スプライン", "自然スプライン", "補間", "二階微分", "splines"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { x: 'dose', y: 'response' } } }],
};
