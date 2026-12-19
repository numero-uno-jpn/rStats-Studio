// rStats.js kwAllPairsConoverTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'kwAllPairsConoverTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Conover all-pairs test after Kruskal–Wallis", ja: "Kruskal–Wallis 後の Conover 全ペア検定" },
  terms: { en: ["Conover test", "Kruskal Wallis", "all-pairs comparison", "mean ranks", "multiple comparisons"], ja: ["Conover検定", "Kruskal–Wallis検定", "全ペア比較", "平均順位", "多重比較"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
