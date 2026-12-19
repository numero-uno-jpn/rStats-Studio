// rStats.js netleague (rstats-ui metadata: tests-3.json).
export default {
  fn: 'netleague',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "League table of network meta-analysis", ja: "ネットワークメタアナリシスのリーグテーブル" },
  terms: { en: ["network meta-analysis", "league table", "treatment comparisons", "relative effects", "confidence intervals"], ja: ["ネットワークメタアナリシス", "リーグテーブル", "治療比較", "相対効果", "信頼区間"] },
  overloads: [{ id: 'sig-01', models: { fit: ['netmeta'] }  , example: { data: { builtin: 'network-meta' }, models: { fit: 'netmeta' } }}],
};
