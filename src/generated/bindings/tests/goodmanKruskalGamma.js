// rStats.js goodmanKruskalGamma (rstats-ui metadata: tests-2.json).
export default {
  fn: 'goodmanKruskalGamma',
  area: 'tests',
  category: 'relationships',
  title: { en: "Goodman–Kruskal gamma", ja: "Goodman–Kruskal のガンマ係数" },
  terms: { en: ["Goodman Kruskal gamma", "ordinal association", "concordance", "contingency table", "association measure"], ja: ["Goodman–Kruskalのガンマ", "順序尺度", "一致", "分割表", "関連の指標"] },
  overloads: [{ id: 'sig-01', columns: { table: 'matrix' }, columnKinds: { table: { kind: 'counts', min: 2, order: 'grades', missing: 'stop' } }, example: { data: { dataset: 'paired-test-agreement' }, columns: { table: ['after_positive', 'after_negative'] } } }],
};
