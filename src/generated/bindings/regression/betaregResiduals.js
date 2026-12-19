// rStats.js betaregResiduals (rstats-ui metadata: regression-1.json).
export default {
  fn: 'betaregResiduals', area: 'regression', category: 'models',
  title: { en: "Residuals from a beta regression model", ja: "ベータ回帰モデルの残差" },
  terms: { en: ["beta regression", "residuals", "quantile residuals", "deviance residuals", "diagnostics"], ja: ["ベータ回帰", "残差", "分位残差", "逸脱度残差", "診断"] },
  overloads: [{ id: 'sig-01', models: { fit: ['betareg'] }, example: { data: { dataset: 'beta-proportions' }, models: { fit: 'betareg' } }}],
};
