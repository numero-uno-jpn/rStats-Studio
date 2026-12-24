// rStats.js add1 (rstats-ui metadata: tests-1.json).
export default {
  fn: 'add1',
  area: 'tests',
  category: 'models',
  title: { en: 'Add-one-term model comparison', ja: '1 項追加モデル比較' },
  terms: {
    en: ['add terms', 'model selection', 'linear model', 'generalized linear model', 'AIC', 'BIC'],
    ja: ['項の追加', 'モデル選択', '線形モデル', '一般化線形モデル', 'AIC', 'BIC'],
  },
  overloads: [
    {
      id: 'sig-01', more: ['options.scale'],
      models: { fit: ['lm', 'glm'] },
      example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' }, values: { 'options.scope': '~ bill_depth_mm' } },
    },
  ],
};
