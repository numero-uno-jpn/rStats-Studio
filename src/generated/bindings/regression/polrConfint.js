// rStats.js polrConfint (rstats-ui metadata: regression-1.json).
export default {
  fn: 'polrConfint',
  area: 'regression',
  category: 'models',
  title: { en: "Confidence intervals for ordinal regression coefficients", ja: "順序回帰係数の信頼区間" },
  terms: { en: ["ordinal regression", "confidence intervals", "profile likelihood", "slope coefficients", "cut points"], ja: ["順序回帰", "信頼区間", "プロファイル尤度", "傾き係数", "閾値"] },
  overloads: [{ id: 'sig-01', models: { fit: ['polr'] }, example: { data: { sample: 'student-performance' }, models: { fit: 'polr' }, values: { 'options.method': 'wald' } } }],
};
