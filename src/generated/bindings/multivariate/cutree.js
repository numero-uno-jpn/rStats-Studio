// rStats.js cutree (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'cutree',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Cut a hierarchical clustering tree", ja: "階層クラスタリング樹の切断" },
  terms: { en: ["hierarchical clustering", "cutree", "cluster membership", "number of clusters", "tree height"], ja: ["階層クラスタリング", "cutree", "クラスタ所属", "クラスタ数", "樹高"] },
  overloads: [{ id: 'sig-01', models: { tree: ['hclust'] }, example: { data: { dataset: 'six-object-cluster-distance-matrix' }, models: { tree: 'hclust' }, values: { 'options.k': 2 } } }],
};
