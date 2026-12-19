// rStats.js epsilonSquared (rstats-ui metadata: tests-1.json).
export default {
  fn: 'epsilonSquared',
  area: 'tests',
  category: 'compare',
  title: { en: 'Epsilon squared', ja: 'イプシロン二乗' },
  terms: {
    en: ['epsilon squared', 'effect size', 'ANOVA', 'analysis of variance', 'partial effect size'],
    ja: ['イプシロン二乗', '効果量', '分散分析', 'ANOVA', '偏効果量'],
  },
  overloads: [{ id: 'sig-01', models: { model: ['aov'] }, example: { data: { sample: 'palmer-penguins' }, models: { model: 'aov' } } }],
};
