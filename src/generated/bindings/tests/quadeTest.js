// rStats.js quadeTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'quadeTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Quade test for a complete block design", ja: "完全ブロック計画の Quade 検定" },
  terms: { en: ["Quade test", "blocked design", "rank test", "treatment comparison", "nonparametric"], ja: ["Quade検定", "ブロック計画", "順位検定", "処置比較", "ノンパラメトリック"] },
  overloads: [{ id: 'sig-02', formula: { path: 'formula', template: '{response} ~ {group} | {block}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } }, group: { role: 'group', label: { en: 'Treatment', ja: '処置の列' } }, block: { label: { en: 'Block', ja: 'ブロックの列' } } } } }],
};
