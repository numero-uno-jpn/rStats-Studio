// rStats.js anova (rstats-ui metadata: tests-1.json).
export default {
  fn: 'anova',
  area: 'tests',
  category: 'compare',
  title: { en: 'Analysis of variance table', ja: '分散分析表' },
  terms: {
    en: ['analysis of variance', 'ANOVA', 'model comparison', 'linear model', 'sequential sums of squares'],
    ja: ['分散分析', 'ANOVA', 'モデル比較', '線形モデル', '逐次平方和'],
  },
  overloads: [
    {
      id: 'sig-01',
      models: {
        fit: ['lm', 'aov'],
        fits: { kinds: ['lm', 'aov'], multiple: true },
      },
      example: { data: { sample: 'palmer-penguins' }, models: { fit: 'aov', fits: { kinds: ['lm'], multiple: true } } },
    },
  ],
};
