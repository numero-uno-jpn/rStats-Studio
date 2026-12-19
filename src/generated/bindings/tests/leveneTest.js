// rStats.js leveneTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'leveneTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Levene's test for homogeneity of variance", ja: "Levene の等分散性検定" },
  terms: { en: ["Levene test", "homogeneity of variance", "group comparison", "median center", "mean center"], ja: ["Levene検定", "等分散性", "群間比較", "中央値", "平均値"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { y: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
