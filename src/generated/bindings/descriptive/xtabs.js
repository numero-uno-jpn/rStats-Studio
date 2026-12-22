// rStats.js xtabs (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'xtabs', area: 'descriptive', category: 'describe',
  title: { en: "Contingency table from a formula", ja: "式による分割表" },
  terms: { en: ["xtabs", "contingency table", "cross tabulation", "frequency table", "categorical variables"], ja: ["xtabs", "分割表", "クロス集計", "度数表", "カテゴリ変数"] },
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '~ {group}', slots: { group: { role: 'group', multiple: true, kind: 'dimensions', order: 'dimensions', label: { en: 'Dimensions', ja: '表の次元' } } } }, example: { data: { sample: 'palmer-penguins' }, slots: { group: ['species', 'sex'] } } }],
};
