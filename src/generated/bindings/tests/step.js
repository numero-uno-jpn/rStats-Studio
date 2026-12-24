// rStats.js step (rstats-ui metadata: tests-4.json).
export default {
  fn: 'step', area: 'tests', category: 'models',
  title: { en: "Stepwise model selection by AIC", ja: "AIC によるステップワイズモデル選択" },
  terms: { en: ["stepwise selection", "AIC", "linear model", "generalized linear model", "model scope"], ja: ["ステップワイズ選択", "AIC", "線形モデル", "一般化線形モデル", "モデル範囲"] },
  overloads: [{ id: 'sig-01', more: ['options.scale'], models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } }}],
};
