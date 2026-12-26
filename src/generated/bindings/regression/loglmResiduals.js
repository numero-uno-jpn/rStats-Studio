// rStats.js loglmResiduals (rstats-ui metadata: regression-1.json).
export default {
  fn: 'loglmResiduals',
  area: 'regression',
  category: 'models',
  title: { en: "Residuals from a log-linear model", ja: "対数線形モデルの残差" },
  terms: { en: ["log-linear model", "residuals", "deviance residuals", "Pearson residuals", "contingency table"], ja: ["対数線形モデル", "残差", "逸脱度残差", "Pearson残差", "分割表"] },
  overloads: [{ id: 'sig-01', models: { fit: ['loglm'] }, example: { data: { dataset: 'bicycle-helmets' }, models: { fit: 'loglm' } } }],
};
