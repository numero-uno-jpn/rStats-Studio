// rStats.js nlsSummary (rstats-ui metadata: regression-1.json).
export default {
  fn: 'nlsSummary',
  area: 'regression',
  category: 'models',
  title: { en: "Summary of a nonlinear least-squares model", ja: "非線形最小二乗モデルの要約" },
  terms: { en: ["nonlinear regression", "model summary", "parameter estimates", "standard errors", "nls"], ja: ["非線形回帰", "モデル要約", "パラメータ推定", "標準誤差", "nls"] },
  overloads: [{ id: 'sig-01', models: { fit: ['nls'] }, example: { data: { dataset: 'self-start-logistic' }, models: { fit: 'nls' } } }],
};
