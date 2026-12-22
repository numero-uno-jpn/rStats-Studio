// rStats.js dist (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'dist',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Pairwise dissimilarities between observations", ja: "観測間のペアごとの非類似度" },
  terms: { en: ["distance matrix", "dissimilarity", "Euclidean distance", "Manhattan distance", "Gower"], ja: ["距離行列", "非類似度", "Euclid距離", "Manhattan距離", "Gower"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'variables' } }, example: { data: { sample: 'iris' }, columns: { x: ['sepal.length', 'sepal.width', 'petal.length', 'petal.width'] }, values: { 'options.method': 'euclidean' } } }],
};
