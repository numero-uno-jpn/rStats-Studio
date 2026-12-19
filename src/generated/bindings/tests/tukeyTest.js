// rStats.js tukeyTest (rstats-ui metadata: tests-4.json).
export default {
  fn: 'tukeyTest', area: 'tests', category: 'compare',
  title: { en: "Tukey all-pairs test of means", ja: "Tukey 平均の全ペア検定" },
  terms: { en: ["Tukey test", "all-pairs comparison", "Tukey Kramer", "multiple comparisons", "means"], ja: ["Tukey検定", "全ペア比較", "Tukey–Kramer", "多重比較", "平均"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
