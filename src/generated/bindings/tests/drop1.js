// rStats.js drop1 (rstats-ui metadata: tests-1.json).
export default {
  fn: 'drop1',
  area: 'tests',
  category: 'models',
  title: { en: 'Drop-one-term model comparison', ja: '1 項削除モデル比較' },
  terms: {
    en: ['drop terms', 'model selection', 'linear model', 'generalized linear model', 'AIC', 'BIC'],
    ja: ['項の削除', 'モデル選択', '線形モデル', '一般化線形モデル', 'AIC', 'BIC'],
  },
  overloads: [
    {
      id: 'sig-01', more: ['options.scale'],
      models: { fit: ['lm', 'glm'] },
      example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } },
    },
  ],
};
