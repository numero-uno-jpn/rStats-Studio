// rStats.js netmeta (rstats-ui metadata: tests-3.json).
export default {
  fn: 'netmeta',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Frequentist network meta-analysis", ja: "頻度論的ネットワークメタアナリシス" },
  terms: { en: ["network meta-analysis", "treatment network", "common effects", "random effects", "P scores", "netmeta"], ja: ["ネットワークメタアナリシス", "治療ネットワーク", "共通効果", "変量効果", "Pスコア", "netmeta"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { TE: 'values', seTE: 'values', treat1: 'values', treat2: 'values', studlab: 'values' }, example: { data: { builtin: 'network-meta' }, columns: { TE: 'Effect', seTE: 'SE', treat1: 'Treatment 1', treat2: 'Treatment 2', studlab: 'Study' } } }],
};
