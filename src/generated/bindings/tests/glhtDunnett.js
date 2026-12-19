// rStats.js glhtDunnett (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glhtDunnett',
  area: 'tests',
  category: 'compare',
  title: { en: "Dunnett's many-to-one test", ja: "Dunnett 多対一検定" },
  terms: { en: ["Dunnett test", "many-to-one", "control group", "simultaneous inference", "ANOVA"], ja: ["Dunnett検定", "多対一比較", "対照群", "同時推測", "分散分析"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } } }],
};
