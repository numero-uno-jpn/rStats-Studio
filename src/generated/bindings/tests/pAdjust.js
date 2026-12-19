// rStats.js pAdjust (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pAdjust',
  area: 'tests',
  category: 'compare',
  title: { en: "P-value adjustment", ja: "p 値の調整" },
  terms: { en: ["p-value adjustment", "multiple comparisons", "Bonferroni", "Holm", "false discovery rate"], ja: ["p値調整", "多重比較", "Bonferroni", "Holm", "偽発見率"] },
  overloads: [{ id: 'sig-01', columns: { p: 'values' }  , example: { data: { dataset: 'basic-vectors' }, columns: { p: 'p' }, values: { options: 'holm' } }}],
};
