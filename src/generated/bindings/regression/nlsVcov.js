// rStats.js nlsVcov (rstats-ui metadata: regression-1.json).
export default {
  fn: 'nlsVcov',
  area: 'regression',
  category: 'models',
  title: { en: "Covariance matrix of nonlinear model parameters", ja: "非線形モデルパラメータの共分散行列" },
  terms: { en: ["nonlinear regression", "covariance matrix", "parameter uncertainty", "standard errors", "nls"], ja: ["非線形回帰", "共分散行列", "パラメータ不確実性", "標準誤差", "nls"] },
  overloads: [{ id: 'sig-01', models: { fit: ['nls'] }, example: { data: { dataset: 'self-start-logistic' }, models: { fit: 'nls' } } }],
};
