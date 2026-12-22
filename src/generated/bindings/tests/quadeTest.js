// rStats.js quadeTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'quadeTest', area: 'tests', category: 'compare',
  title: { en: "Quade test for a complete block design", ja: "完全ブロック計画の Quade 検定" },
  terms: { en: ["Quade test", "blocked design", "rank test", "treatment comparison", "nonparametric"], ja: ["Quade検定", "ブロック計画", "順位検定", "処置比較", "ノンパラメトリック"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Blocks-by-treatments matrix', ja: 'ブロック×処置の行列' }, columns: { y: 'matrix' }, columnKinds: { y: { kind: 'conditions', min: 2 } }, example: { data: { dataset: 'paired-measurements' }, columns: { y: ['method_a', 'method_b'] } } },
    { id: 'sig-02', label: { en: 'Formula', ja: '式' }, formula: { path: 'formula', template: '{response} ~ {group} | {block}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } }, group: { role: 'group', label: { en: 'Treatment', ja: '処置の列' } }, block: { label: { en: 'Block', ja: 'ブロックの列' } } } }, example: { data: { dataset: 'matched-binary-tests' }, slots: { response: 'risk_score', group: 'case', block: 'matched_set' }, levels: { case: [0, 1] } } },
  ],
};
