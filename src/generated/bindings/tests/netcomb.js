// rStats.js netcomb (rstats-ui metadata: tests-3.json).
export default {
  fn: 'netcomb',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Combine network meta-analysis results", ja: "ネットワークメタアナリシス結果の統合" },
  terms: { en: ["network meta-analysis", "netcomb", "treatment network", "inactive treatments", "netmeta"], ja: ["ネットワークメタアナリシス", "netcomb", "治療ネットワーク", "非アクティブ治療", "netmeta"] },
  overloads: [{ id: 'sig-01', models: { fit: ['netmeta'] }  , example: { data: { builtin: 'network-meta' }, models: { fit: 'netmeta' } }}],
};
