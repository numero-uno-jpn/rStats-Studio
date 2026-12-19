// rStats.js hclust (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'hclust',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Hierarchical agglomerative clustering", ja: "階層的凝集クラスタリング" },
  terms: { en: ["hierarchical clustering", "linkage", "Ward method", "dendrogram", "distance matrix"], ja: ["階層クラスタリング", "連結法", "Ward法", "デンドログラム", "距離行列"] },
  fits: true,
  overloads: [{ id: 'sig-01', models: { d: ['dist', 'asDist'] }, example: { data: { dataset: 'six-object-cluster-distance-matrix' }, models: { d: 'asDist' }, values: { 'options.method': 'ward.D2' } } }],
};
