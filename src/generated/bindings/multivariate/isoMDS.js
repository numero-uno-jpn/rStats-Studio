// rStats.js isoMDS (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'isoMDS',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Non-metric multidimensional scaling", ja: "非計量多次元尺度構成法" },
  terms: { en: ["nonmetric MDS", "Kruskal stress", "dissimilarity", "multidimensional scaling", "ordination"], ja: ["非計量MDS", "Kruskalストレス", "非類似度", "多次元尺度構成法", "序列化"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Distance matrix', ja: '距離行列' }, columns: { input: 'matrix' }, columnKinds: { input: { kind: 'distances', square: true, order: 'table', missing: 'stop' } }, },
    { id: 'sig-01', key: 'dist', label: { en: 'Distance result', ja: '距離オブジェクト' }, models: { input: ['dist', 'asDist'] }, },
  ],
};
