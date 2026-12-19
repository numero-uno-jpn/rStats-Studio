// rStats.js dunnTest (rstats-ui metadata: tests.json).
export default {
  fn: 'dunnTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Dunn's test", ja: 'ダン検定' },
  terms: {
    en: ['Dunn', 'rank comparisons', 'post hoc', 'multiple comparisons', 'adjusted p-values'],
    ja: ['ダン検定', '順位の比較', '事後検定', '多重比較', '調整済み p 値'],
  },
  overloads: [
    {
      id: 'sig-01',
      columns: { x: 'values', g: 'values' },
      example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } },
    },
  ],
};
