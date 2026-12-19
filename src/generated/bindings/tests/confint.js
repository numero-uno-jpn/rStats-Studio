// rStats.js confint (rstats-ui metadata: tests.json).
export default {
  fn: 'confint',
  area: 'tests',
  category: 'models',
  title: { en: 'Linear model confidence intervals', ja: '線形モデルの信頼区間' },
  terms: {
    en: ['confidence interval', 'linear model', 'regression coefficients', 'lm'],
    ja: ['信頼区間', '線形モデル', '回帰係数', 'lm'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: { fit: ['lm'] },
      example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } },
    }
  ],
};
