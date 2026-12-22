// rStats.js frdAllPairsNemenyiTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'frdAllPairsNemenyiTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Nemenyi's all-pairs test for Friedman ranks", ja: "フリードマン順位のネメニ検定 (全ペア)" },
  terms: { en: ["Nemenyi test", "Friedman test", "all-pairs comparison", "blocked design", "mean ranks"], ja: ["ネメニ検定", "フリードマン検定", "全ペア比較", "ブロック計画", "平均順位"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Blocks-by-groups matrix', ja: 'ブロック×群の行列' }, columns: { y: 'matrix' }, columnKinds: { y: { kind: 'conditions', min: 2, missing: 'leaveOut' } }, example: { data: { dataset: 'paired-measurements' }, columns: { y: ['method_a', 'method_b'] } } },
    { id: 'sig-02', label: { en: 'Long-form observations', ja: '縦長形式の観測値' }, columns: { y: 'values', groups: 'values', blocks: 'values' }, example: { data: { dataset: 'matched-binary-tests' }, columns: { y: 'risk_score', groups: 'case', blocks: 'matched_set' }, levels: { case: [0, 1] } } },
  ],
};
