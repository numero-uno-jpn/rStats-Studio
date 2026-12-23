// rStats.js pageTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pageTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Page's ordered aligned rank test", ja: "Page の順序付き整列順位検定" },
  terms: { en: ["Page test", "ordered alternatives", "Friedman", "blocked design", "rank test"], ja: ["Page検定", "順序対立仮説", "Friedman検定", "ブロック計画", "順位検定"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Blocks-by-treatments matrix', ja: 'ブロック×処置の行列' }, columns: { y: 'matrix' }, columnKinds: { y: { kind: 'conditions', min: 2, order: 'trend', missing: 'leaveOut' } }, example: { data: { dataset: 'paired-measurements' }, columns: { y: ['method_a', 'method_b'] } }},
    { id: 'sig-02', label: { en: 'Long-form observations', ja: '縦長形式の観測値' }, columns: { x: 'values', groups: 'values', blocks: 'values' }  , example: { data: { dataset: 'matched-binary-tests' }, columns: { x: 'risk_score', groups: 'case', blocks: 'matched_set' }, levels: { case: [0, 1] } }},
    // sig-03 (a formula) takes no order of the treatments (rStats.js 1.47.0): words would be tested in alphabetical order.
  ],
};
