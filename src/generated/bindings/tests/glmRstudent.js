// rStats.js glmRstudent (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmRstudent',
  area: 'tests',
  category: 'models',
  title: { en: "Studentized residuals of a generalized linear model", ja: "一般化線形モデルのスチューデント化残差" },
  terms: { en: ["GLM", "studentized residuals", "Pearson residuals", "outlier diagnostics", "case deletion"], ja: ["GLM", "スチューデント化残差", "ピアソン残差", "外れ値診断", "ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fit: 'glm' } } }],
};
