// rStats.js tamhaneT2Test (rstats-ui metadata: tests-4.json).
export default {
  fn: 'tamhaneT2Test', area: 'tests', category: 'compare',
  title: { en: "Tamhane's T2 all-pairs test", ja: "Tamhane の T2 全ペア検定" },
  terms: { en: ["Tamhane T2", "Welch Satterthwaite", "all-pairs comparison", "unequal variances", "multiple comparisons"], ja: ["TamhaneのT2", "Welch–Satterthwaite", "全ペア比較", "不等分散", "多重比較"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
