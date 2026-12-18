// rStats.js TukeyHSD (rstats-ui metadata: tests-4.json).
export default {
  fn: 'TukeyHSD',
  area: 'tests',
  category: 'compare',
  title: { en: "Tukey honest significant differences", ja: "Tukey の正直有意差検定" },
  terms: { en: ["Tukey HSD", "Tukey Kramer", "all-pairs comparison", "ANOVA", "simultaneous intervals"], ja: ["Tukey HSD", "Tukey–Kramer", "全ペア比較", "分散分析", "同時信頼区間"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, scales: { x: ['continuous'] }  , example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
