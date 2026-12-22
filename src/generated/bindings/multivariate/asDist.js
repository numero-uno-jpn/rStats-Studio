// rStats.js asDist (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'asDist',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Convert a square matrix to a dissimilarity object", ja: "正方行列を非類似度オブジェクトに変換" },
  terms: { en: ["distance matrix", "dissimilarity", "lower triangle", "as.dist", "clustering input"], ja: ["距離行列", "非類似度", "下三角", "as.dist", "クラスタリング入力"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'distances', square: true, order: 'table' } }, example: { data: { dataset: 'six-object-cluster-distance-matrix' }, columns: { x: ['A', 'B', 'C', 'D', 'E', 'F'] }, values: { 'options.labels': ['A', 'B', 'C', 'D', 'E', 'F'] } } }],
};
