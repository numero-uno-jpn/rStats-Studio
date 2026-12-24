// rStats.js extractAIC (rstats-ui metadata: tests-2.json).
export default {
  fn: 'extractAIC',
  area: 'tests',
  category: 'models',
  title: { en: 'Extract AIC criterion', ja: 'AIC 基準の抽出' },
  terms: {
    en: ['AIC', 'model selection', 'degrees of freedom', 'linear model', 'generalized linear model'],
    ja: ['AIC', 'モデル選択', '自由度', '線形モデル', '一般化線形モデル'],
  },
  overloads: [{ id: 'sig-01', more: ['options.scale'], models: { fit: ['lm', 'glm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
