// rStats.js netrank (rstats-ui metadata: tests-3.json).
export default {
  fn: 'netrank',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "P-scores for network meta-analysis", ja: "ネットワークメタアナリシスの P スコア" },
  terms: { en: ["network meta-analysis", "P scores", "treatment ranking", "relative effects", "netrank"], ja: ["ネットワークメタアナリシス", "Pスコア", "治療順位", "相対効果", "netrank"] },
  overloads: [{ id: 'sig-01', models: { fit: ['netmeta'] }  , example: { data: { builtin: 'network-meta' }, models: { fit: 'netmeta' } }}],
};
