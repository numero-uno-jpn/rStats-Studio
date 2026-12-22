// rStats.js cmdscale (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'cmdscale',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Classical multidimensional scaling", ja: "古典的多次元尺度構成法" },
  terms: { en: ["classical MDS", "metric multidimensional scaling", "distance matrix", "eigenvalues", "Cailliez correction"], ja: ["古典的MDS", "計量多次元尺度構成法", "距離行列", "固有値", "Cailliez補正"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Distance matrix', ja: '距離行列' }, columns: { input: 'matrix' }, columnKinds: { input: { kind: 'distances', square: true, order: 'table', missing: 'stop' } }, example: { data: { dataset: 'four-object-distance-matrix' }, columns: { input: ['A', 'B', 'C', 'D'] }, values: { 'options.k': 2 } } },
    { id: 'sig-01', key: 'dist', label: { en: 'Distance result', ja: '距離オブジェクト' }, models: { input: ['dist', 'asDist'] }, example: { data: { dataset: 'six-object-cluster-distance-matrix' }, models: { input: 'asDist' }, values: { 'options.k': 2 } } },
  ],
};
