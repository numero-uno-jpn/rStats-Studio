// rStats.js aovEz (rstats-ui metadata: tests.json).
export default {
  fn: 'aovEz',
  area: 'tests',
  category: 'compare',
  title: { en: 'Repeated-measures ANOVA', ja: '反復測定分散分析' },
  terms: {
    en: ['repeated measures', 'within-subjects', 'between-subjects', 'mixed ANOVA', 'afex'],
    ja: ['反復測定', '被験者内要因', '被験者間要因', '混合計画', '分散分析'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { 'options.id': 'name', 'options.dv': 'name', 'options.between': 'names', 'options.within': 'names', 'options.observed': 'names' }, columnKinds: { 'options.between': { kind: 'factors' }, 'options.within': { kind: 'factors' }, 'options.observed': { kind: 'factors' } },
      example: { data: { sample: 'longitudinal-mixed' }, columns: { 'options.id': 'subject_id', 'options.dv': 'outcome', 'options.between': ['treatment'], 'options.within': ['time'] } },
    }
  ],
};
