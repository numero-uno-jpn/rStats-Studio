// rStats.js kwAllPairsDunnTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'kwAllPairsDunnTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Dunn all-pairs test after Kruskal–Wallis", ja: "Kruskal–Wallis 後の Dunn 全ペア検定" },
  terms: { en: ["Dunn test", "Kruskal Wallis", "all-pairs comparison", "mean ranks", "adjusted p-values"], ja: ["Dunn検定", "Kruskal–Wallis検定", "全ペア比較", "平均順位", "調整済みp値"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
