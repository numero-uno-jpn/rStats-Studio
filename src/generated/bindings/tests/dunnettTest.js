// rStats.js dunnettTest (rstats-ui metadata: tests-1.json).
export default {
  fn: 'dunnettTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Dunnett test', ja: 'ダネット検定' },
  terms: {
    en: ['Dunnett test', 'many-to-one comparison', 'control group', 'multiple comparisons', 'pooled variance'],
    ja: ['ダネット検定', '多対1比較', '対照群', '多重比較', 'プールした分散'],
  },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } } }],
};
