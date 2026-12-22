// rStats.js kmeans (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'kmeans',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "K-means clustering", ja: "k-means クラスタリング" },
  terms: { en: ["k-means", "Hartigan Wong", "Lloyd algorithm", "cluster centers", "within-cluster sum of squares"], ja: ["k-means", "Hartigan–Wong", "Lloydアルゴリズム", "クラスタ中心", "クラスタ内平方和"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'variables', missing: 'leaveOut' } }, example: { data: { sample: 'iris' }, columns: { x: ['sepal.length', 'sepal.width', 'petal.length', 'petal.width'] }, values: { centersInput: 3, 'options.nstart': 25, 'options.iterMax': 100 } } }],
};
