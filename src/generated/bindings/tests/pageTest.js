// rStats.js pageTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pageTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Page's ordered aligned rank test", ja: "Page の順序付き整列順位検定" },
  terms: { en: ["Page test", "ordered alternatives", "Friedman", "blocked design", "rank test"], ja: ["Page検定", "順序対立仮説", "Friedman検定", "ブロック計画", "順位検定"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Blocks-by-treatments matrix', ja: 'ブロック×処置の行列' }, columns: { y: 'matrix' }  , example: { data: { dataset: 'matched-binary-tests' }, columns: { y: ['response_a', 'response_b', 'response_c'] } }},
    { id: 'sig-02', label: { en: 'Long-form observations', ja: '縦長形式の観測値' }, columns: { x: 'values', groups: 'values', blocks: 'values' }  , example: { data: { dataset: 'matched-binary-tests' }, columns: { x: 'response_a', groups: 'case', blocks: 'matched_set' }, levels: { groups: [0, 1] } }},
    { id: 'sig-03', label: { en: 'Formula', ja: '式' }, formula: { path: 'formula', template: '{response} ~ {group} | {block}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } }, group: { role: 'group', label: { en: 'Treatment', ja: '処置の列' } }, block: { label: { en: 'Block', ja: 'ブロックの列' } } } }  , example: { data: { dataset: 'matched-binary-tests' }, slots: { response: 'response_a', group: 'case', block: 'matched_set' }, levels: { case: [0, 1] } }},
  ],
};
