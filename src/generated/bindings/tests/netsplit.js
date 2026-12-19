// rStats.js netsplit (rstats-ui metadata: tests-3.json).
export default {
  fn: 'netsplit',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Direct and indirect evidence in network meta-analysis", ja: "ネットワークメタアナリシスの直接・間接エビデンス" },
  terms: { en: ["network meta-analysis", "direct evidence", "indirect evidence", "back calculation", "treatment comparison"], ja: ["ネットワークメタアナリシス", "直接エビデンス", "間接エビデンス", "バック計算", "治療比較"] },
  overloads: [{ id: 'sig-01', models: { fit: ['netmeta'] }  , example: { data: { builtin: 'network-meta' }, models: { fit: 'netmeta' } }}],
};
