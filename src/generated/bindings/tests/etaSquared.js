// rStats.js etaSquared (rstats-ui metadata: tests-2.json).
export default {
  fn: 'etaSquared',
  area: 'tests',
  category: 'compare',
  title: { en: 'Eta squared', ja: 'イータ二乗' },
  terms: {
    en: ['eta squared', 'effect size', 'ANOVA', 'analysis of variance', 'partial effect size'],
    ja: ['イータ二乗', '効果量', '分散分析', 'ANOVA', '偏効果量'],
  },
  overloads: [{ id: 'sig-01', models: { model: ['aov'] }, example: { data: { sample: 'palmer-penguins' }, models: { model: 'aov' } } }],
};
