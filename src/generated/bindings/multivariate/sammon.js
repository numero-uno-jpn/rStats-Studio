// rStats.js sammon (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'sammon',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Sammon nonlinear multidimensional scaling", ja: "Sammon 非線形多次元尺度構成法" },
  terms: { en: ["Sammon mapping", "nonlinear MDS", "stress minimization", "dissimilarity", "ordination"], ja: ["Sammon写像", "非線形MDS", "ストレス最小化", "非類似度", "序列化"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Distance matrix', ja: '距離行列' }, columns: { input: 'matrix' }, columnKinds: { input: { kind: 'distances', square: true, order: 'table', missing: 'stop' } }, example: { data: { dataset: 'six-object-cluster-distance-matrix' }, columns: { input: ['A', 'B', 'C', 'D', 'E', 'F'] } } },
    { id: 'sig-01', key: 'dist', label: { en: 'Distance result', ja: '距離オブジェクト' }, models: { input: ['dist', 'asDist'] }, example: { data: { dataset: 'drink-tastes' }, models: { input: { fn: 'dist', columns: { x: ['sweet', 'sour', 'bitter', 'fizzy', 'creamy', 'aroma'] } } } } },
  ],
};
