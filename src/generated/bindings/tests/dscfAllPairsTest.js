// rStats.js dscfAllPairsTest (rstats-ui metadata: tests-1.json).
export default {
  fn: 'dscfAllPairsTest',
  area: 'tests',
  category: 'compare',
  title: { en: 'Dwass–Steel–Critchlow–Fligner all-pairs test', ja: 'Dwass–Steel–Critchlow–Fligner 全ペア検定' },
  terms: {
    en: ['DSCF test', 'all-pairs comparison', 'Mann-Whitney', 'rank test', 'multiple comparisons'],
    ja: ['DSCF 検定', '全ペア比較', 'マン・ホイットニー検定', '順位検定', '多重比較'],
  },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } } }],
};
