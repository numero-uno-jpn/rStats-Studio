// rStats.js coefci (rstats-ui metadata: tests-1.json).
export default {
  fn: 'coefci',
  area: 'tests',
  category: 'models',
  title: { en: 'Coefficient confidence intervals', ja: '回帰係数の信頼区間' },
  terms: {
    en: ['coefficient confidence interval', 'robust standard errors', 'linear model', 'generalized linear model'],
    ja: ['回帰係数の信頼区間', 'ロバスト標準誤差', '線形モデル', '一般化線形モデル'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { fit: ['lm', 'glm'] },
      example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } },
    },
  ],
};
