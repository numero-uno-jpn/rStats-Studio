// rStats.js netconnection (rstats-ui metadata: tests-3.json).
export default {
  fn: 'netconnection',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Connected components of a treatment network", ja: "治療ネットワークの連結成分" },
  terms: { en: ["network meta-analysis", "connected components", "treatments", "study contrasts", "network connectivity"], ja: ["ネットワークメタアナリシス", "連結成分", "治療", "研究内比較", "ネットワーク連結性"] },
  overloads: [{ id: 'sig-01', columns: { treat1: 'values', treat2: 'values', studlab: 'values' }  , example: { data: { builtin: 'network-meta' }, columns: { treat1: 'Treatment 1', treat2: 'Treatment 2', studlab: 'Study' } }}],
};
