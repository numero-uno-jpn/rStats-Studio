// rStats.js coeftest (rstats-ui metadata: tests-1.json).
export default {
  fn: 'coeftest',
  area: 'tests',
  category: 'models',
  title: { en: 'Coefficient tests', ja: '回帰係数の検定' },
  terms: {
    en: ['coefficient test', 'robust standard errors', 'Wald test', 'linear model', 'generalized linear model'],
    ja: ['回帰係数の検定', 'ロバスト標準誤差', 'Wald 検定', '線形モデル', '一般化線形モデル'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { fit: ['lm', 'glm'] },
      example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } },
    },
  ],
};
