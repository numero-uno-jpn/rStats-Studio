// rStats.js Anova (rstats-ui metadata: tests.json).
export default {
  fn: 'Anova',
  area: 'tests',
  category: 'compare',
  title: { en: 'Type II / III analysis of variance', ja: 'タイプ II・III 分散分析' },
  terms: {
    en: ['type II', 'type III', 'analysis of variance', 'linear model', 'term tests'],
    ja: ['タイプ II', 'タイプ III', '分散分析', '線形モデル', '項の検定'],
  },
  fits: true,
  overloads: [
    {
      id: 'sig-01',
      models: { fit: ['lm'] },
      example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } },
    }
  ],
};
