// rStats.js stepAIC (rstats-ui metadata: tests-4.json).
export default {
  fn: 'stepAIC', area: 'tests', category: 'models',
  title: { en: "Stepwise model selection by AIC (MASS)", ja: "AIC によるステップワイズモデル選択 (MASS)" },
  terms: { en: ["stepAIC", "MASS", "stepwise selection", "AIC", "linear model", "generalized linear model"], ja: ["stepAIC", "MASS", "ステップワイズ選択", "AIC", "線形モデル", "一般化線形モデル"] },
  overloads: [{ id: 'sig-01', more: ['options.scale'], models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } }}],
};
