// rStats.js kwManyOneConoverTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'kwManyOneConoverTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Conover many-to-one test after Kruskal–Wallis", ja: "Kruskal–Wallis 後の Conover 多対一検定" },
  terms: { en: ["Conover test", "Kruskal Wallis", "many-to-one", "control group", "mean ranks"], ja: ["Conover検定", "Kruskal–Wallis検定", "多対一比較", "対照群", "平均順位"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
