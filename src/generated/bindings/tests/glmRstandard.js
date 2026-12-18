// rStats.js glmRstandard (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmRstandard',
  area: 'tests',
  category: 'models',
  title: { en: "Standardized residuals of a generalized linear model", ja: "一般化線形モデルの標準化残差" },
  terms: { en: ["GLM", "standardized residuals", "Pearson residuals", "deviance residuals", "diagnostics"], ja: ["GLM", "標準化残差", "ピアソン残差", "逸脱度残差", "診断"] },
  overloads: [{ id: 'sig-01', models: { given: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { given: 'glm' }, values: { 'options.type': 'pearson' } } }],
};
