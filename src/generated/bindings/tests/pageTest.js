// rStats.js pageTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pageTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Page's ordered aligned rank test", ja: "Page の順序付き整列順位検定" },
  terms: { en: ["Page test", "ordered alternatives", "Friedman", "blocked design", "rank test"], ja: ["Page検定", "順序対立仮説", "Friedman検定", "ブロック計画", "順位検定"] },
  overloads: [{ id: 'sig-03', formula: { path: 'formula', template: '{response} ~ {group} | {block}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '結果の列' } }, group: { role: 'group', label: { en: 'Treatment', ja: '処置の列' } }, block: { label: { en: 'Block', ja: 'ブロックの列' } } } }, hidden: ['options.levels'] }],
};
