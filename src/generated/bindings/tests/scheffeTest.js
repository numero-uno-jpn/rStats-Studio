// rStats.js scheffeTest (rstats-ui metadata: tests-4.json).
export default {
  fn: 'scheffeTest', area: 'tests', category: 'compare',
  title: { en: "Scheffé all-pairs test", ja: "Scheffé 全ペア検定" },
  terms: { en: ["Scheffe test", "all-pairs comparison", "ANOVA", "equal variances", "multiple comparisons"], ja: ["Scheffé検定", "全ペア比較", "分散分析", "等分散", "多重比較"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
