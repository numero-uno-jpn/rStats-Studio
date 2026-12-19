// rStats.js pairwisePropTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pairwisePropTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Pairwise tests of equal proportions", ja: "比率のペアごとの検定" },
  terms: { en: ["pairwise proportions", "two-proportion test", "multiple comparisons", "adjusted p-values", "success counts"], ja: ["比率のペア比較", "2比率検定", "多重比較", "調整済みp値", "成功数"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', n: 'values' }  , example: { data: { builtin: 'meta-binary' }, columns: { x: 'Treatment events', n: 'Treatment total' } }}],
};
