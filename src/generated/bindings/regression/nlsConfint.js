// rStats.js nlsConfint (rstats-ui metadata: regression-1.json).
export default {
  fn: 'nlsConfint',
  area: 'regression',
  category: 'models',
  title: { en: "Confidence intervals for nonlinear model parameters", ja: "非線形モデルパラメータの信頼区間" },
  terms: { en: ["nonlinear regression", "confidence intervals", "profile likelihood", "parameter estimates", "nls"], ja: ["非線形回帰", "信頼区間", "プロファイル尤度", "パラメータ推定", "nls"] },
  overloads: [{ id: 'sig-01', models: { fit: ['nls'] }, example: { data: { dataset: 'self-start-logistic' }, models: { fit: 'nls' }, values: { 'options.method': 'wald' } } }],
};
