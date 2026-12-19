// rStats.js gamesHowellTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'gamesHowellTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Games–Howell all-pairs test", ja: "Games–Howell 全ペア検定" },
  terms: { en: ["Games Howell", "all-pairs comparison", "Welch", "unequal variances", "multiple comparisons"], ja: ["Games–Howell", "全ペア比較", "ウェルチ", "等分散を仮定しない", "多重比較"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } } }],
};
