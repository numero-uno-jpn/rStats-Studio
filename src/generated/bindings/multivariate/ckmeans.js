// rStats.js ckmeans (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'ckmeans',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Optimal one-dimensional k-means clustering", ja: "最適一変量 k-means クラスタリング" },
  terms: { en: ["one-dimensional clustering", "dynamic programming", "optimal k-means", "consecutive clusters", "BIC"], ja: ["一変量クラスタリング", "動的計画法", "最適k-means", "連続クラスタ", "BIC"] },
  fits: true,
  overloads: [{ id: 'sig-01', hidden: ['options.method'], columns: { x: 'values' }, example: { data: { sample: 'iris' }, columns: { x: 'petal length' }, values: { k: 3 } } }],
};
