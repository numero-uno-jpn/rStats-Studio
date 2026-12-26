// rStats.js unique (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'unique', area: 'descriptive', category: 'describe',
  title: { en: "Distinct values in order of appearance", ja: "出現順の一意な値" },
  terms: { en: ["unique values", "distinct", "deduplication", "first occurrence", "data cleaning"], ja: ["一意な値", "重複除去", "重複排除", "初出順", "データクリーニング"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'back-pain-patients' }, columns: { x: 'visits' } } }],
};
