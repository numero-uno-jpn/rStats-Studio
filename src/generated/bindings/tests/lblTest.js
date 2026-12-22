// rStats.js lblTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lblTest',
  area: 'tests',
  category: 'relationships',
  title: { en: "Linear-by-linear association test", ja: "線形傾向検定" },
  terms: { en: ["linear by linear", "Mantel test", "ordinal association", "trend test", "contingency table"], ja: ["線形傾向", "Mantel検定", "順序尺度", "傾向検定", "分割表"] },
  overloads: [{ id: 'sig-01', columns: { table: 'matrix' }, columnKinds: { table: { kind: 'counts', min: 2, order: 'grades', missing: 'stop' } }, example: { data: { dataset: 'paired-test-agreement' }, columns: { table: ['after_positive', 'after_negative'] } }}],
};
