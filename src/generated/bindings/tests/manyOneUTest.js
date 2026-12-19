// rStats.js manyOneUTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'manyOneUTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Steel's many-to-one rank test", ja: "Steel の多対一順位検定" },
  terms: { en: ["Steel test", "many-to-one", "Mann Whitney", "control group", "rank test"], ja: ["Steel検定", "多対一比較", "Mann–Whitney", "対照群", "順位検定"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, hidden: ['options.pAdjustMethod'], example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } } }],
};
