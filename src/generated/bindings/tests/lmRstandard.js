// rStats.js lmRstandard (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmRstandard',
  area: 'tests',
  category: 'models',
  title: { en: "Standardized residuals of a linear model", ja: "線形モデルの標準化残差" },
  terms: { en: ["linear model","standardized residuals","internally studentized","predictive residuals","diagnostics"], ja: ["線形モデル","標準化残差","内部スチューデント化","予測残差","診断"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
