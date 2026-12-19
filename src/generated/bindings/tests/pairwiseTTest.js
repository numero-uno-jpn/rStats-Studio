// rStats.js pairwiseTTest (rstats-ui metadata: tests.json).
export default {
  fn: 'pairwiseTTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Pairwise t-tests', ja: 'ペアごとの t 検定' },
  terms: {
    en: ['pairwise comparisons', 't test', 'multiple comparisons', 'adjusted p-values', 'group means'],
    ja: ['ペアごとの比較', 't 検定', '多重比較', '調整済み p 値', '群平均'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'values', g: 'values' },
     example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } },},
  ],
};
