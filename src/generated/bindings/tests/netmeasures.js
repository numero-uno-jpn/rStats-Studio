// rStats.js netmeasures (rstats-ui metadata: tests-3.json).
export default {
  fn: 'netmeasures',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Network meta-analysis measures", ja: "ネットワークメタアナリシスの指標" },
  terms: { en: ["network meta-analysis", "direct evidence", "evidence proportion", "network measures", "netmeta"], ja: ["ネットワークメタアナリシス", "直接エビデンス", "エビデンス割合", "ネットワーク指標", "netmeta"] },
  overloads: [{ id: 'sig-01', models: { fit: ['netmeta'] }  , example: { data: { builtin: 'network-meta' }, models: { fit: 'netmeta' } }}],
};
