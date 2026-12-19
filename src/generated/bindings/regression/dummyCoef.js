// rStats.js dummyCoef (rstats-ui metadata: regression-1.json).
export default {
  fn: 'dummyCoef',
  area: 'regression',
  category: 'models',
  title: { en: "Expanded coefficients of a linear model", ja: "線形モデルの展開係数" },
  terms: { en: ["linear model", "dummy coefficients", "factor effects", "interaction terms", "model matrix"], ja: ["線形モデル", "ダミー係数", "因子効果", "交互作用項", "モデル行列"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
