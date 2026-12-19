// rStats.js silhouette (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'silhouette',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Silhouette widths for clustering", ja: "クラスタリングのシルエット幅" },
  terms: { en: ["silhouette width", "cluster validation", "Rousseeuw", "average silhouette", "dissimilarity"], ja: ["シルエット幅", "クラスタ妥当性", "Rousseeuw", "平均シルエット", "非類似度"] },
  overloads: [{ id: 'sig-01', models: { d: ['dist', 'asDist'] }, columns: { clusters: 'values' }, example: { data: { dataset: 'six-object-cluster-distance-matrix' }, models: { d: 'asDist' }, columns: { clusters: 'cluster' } } }],
};
