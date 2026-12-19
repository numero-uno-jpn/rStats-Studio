// rStats.js kwAllPairsNemenyiTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'kwAllPairsNemenyiTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Nemenyi all-pairs test after Kruskal–Wallis", ja: "Kruskal–Wallis 後の Nemenyi 全ペア検定" },
  terms: { en: ["Nemenyi test", "Kruskal Wallis", "Tukey Kramer", "all-pairs comparison", "mean ranks"], ja: ["Nemenyi検定", "Kruskal–Wallis検定", "Tukey–Kramer", "全ペア比較", "平均順位"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
