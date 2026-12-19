// rStats.js subset (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'subset', area: 'descriptive', category: 'describe',
  title: { en: "Subset rows of a data frame", ja: "データフレームの行抽出" },
  terms: { en: ["subset", "filter rows", "boolean mask", "data frame", "select columns"], ja: ["subset", "行抽出", "真偽マスク", "データフレーム", "列選択"] },
  overloads: [{ id: 'sig-01', columns: { keep: 'values', 'options.select': 'names' }, example: { data: { dataset: 'dose-response' }, columns: { keep: 'values' }, values: { keep: [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false], 'options.select': ['dose', 'response'] } }}],
};
