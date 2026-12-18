// rStats.js glmResiduals (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmResiduals',
  area: 'tests',
  category: 'models',
  title: { en: "Residuals of a generalized linear model", ja: "一般化線形モデルの残差" },
  terms: { en: ["GLM", "residuals", "deviance residuals", "Pearson residuals", "working residuals"], ja: ["GLM", "残差", "逸脱度残差", "ピアソン残差", "作業残差"] },
  overloads: [
    { id: 'sig-01', models: { fit: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fit: 'glm' }, values: { type: 'deviance' } } },
    { id: 'sig-02', models: { fit: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fit: 'glm' }, values: { 'options.type': 'pearson' } } },
  ],
};
