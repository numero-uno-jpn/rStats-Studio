// rStats.js lmRstudent (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmRstudent',
  area: 'tests',
  category: 'models',
  title: { en: "Studentized residuals of a linear model", ja: "線形モデルのスチューデント化残差" },
  terms: { en: ["linear model","studentized residuals","externally studentized","outlier diagnostics","case deletion"], ja: ["線形モデル","スチューデント化残差","外部スチューデント化","外れ値診断","ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
