// rStats.js scheffePostHoc (rstats-ui metadata: tests-4.json).
export default {
  fn: 'scheffePostHoc', area: 'tests', category: 'compare',
  title: { en: "Scheffé post-hoc contrasts", ja: "Scheffé 事後対比" },
  terms: { en: ["Scheffe", "post hoc", "contrasts", "ANOVA", "simultaneous inference"], ja: ["Scheffé", "事後検定", "対比", "分散分析", "同時推測"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
