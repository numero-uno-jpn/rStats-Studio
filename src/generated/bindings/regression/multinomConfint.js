// rStats.js multinomConfint (rstats-ui metadata: regression-1.json).
export default {
  fn: 'multinomConfint',
  area: 'regression',
  category: 'models',
  title: { en: "Confidence intervals for multinomial coefficients", ja: "多項回帰係数の信頼区間" },
  terms: { en: ["multinomial regression", "confidence intervals", "Wald intervals", "log odds", "coefficients"], ja: ["多項回帰", "信頼区間", "Wald区間", "対数オッズ", "係数"] },
  overloads: [{ id: 'sig-01', models: { fit: ['multinom'] }, example: { data: { sample: 'iris' }, models: { fit: 'multinom' } } }],
};
