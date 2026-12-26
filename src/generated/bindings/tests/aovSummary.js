// rStats.js aovSummary (rstats-ui metadata: tests.json).
export default {
  fn: 'aovSummary',
  area: 'tests',
  category: 'compare',
  title: { en: "ANOVA summary", ja: "分散分析の要約表" },
  terms: {
    en: ['ANOVA table', 'analysis of variance', 'model summary', 'residuals'],
    ja: ['分散分析表', '分散分析', 'モデル要約', '残差'],
  },
  fits: true,
  overloads: [
    { id: 'sig-01', label: { en: 'Stratified ANOVA fit', ja: '層別分散分析の当てはめ' }, models: { fit: ['aov'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: { fn: 'aov', formula: 'outcome ~ factor(time) + Error(factor(subject_id))' } } } },
    { id: 'sig-02', label: { en: 'Linear model fit', ja: '線形モデルの当てはめ' }, models: { fit: ['aov'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'aov' } } },
    { id: 'sig-03', label: { en: 'ANOVA or linear model fit', ja: '分散分析または線形モデルの当てはめ' }, models: { fit: ['aov'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'aov' } } },
  ],
};
