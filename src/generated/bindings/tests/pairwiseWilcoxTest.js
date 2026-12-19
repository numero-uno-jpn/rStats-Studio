// rStats.js pairwiseWilcoxTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pairwiseWilcoxTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Pairwise Wilcoxon tests", ja: "Wilcoxon 検定のペア比較" },
  terms: { en: ["pairwise Wilcoxon", "rank sum test", "signed rank test", "multiple comparisons", "adjusted p-values"], ja: ["Wilcoxonペア比較", "順位和検定", "符号付順位検定", "多重比較", "調整済みp値"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }  , example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
