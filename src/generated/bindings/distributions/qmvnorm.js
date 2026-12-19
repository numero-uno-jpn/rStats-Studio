// rStats.js qmvnorm (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qmvnorm', area: 'distributions', category: 'describe',
  title: { en: "Multivariate normal equicoordinate quantile", ja: "多変量正規分布の等座標分位点" },
  terms: { en: ["multivariate normal","equicoordinate quantile","correlation matrix","covariance matrix","multivariate probability"], ja: ["多変量正規分布","等座標分位点","相関行列","共分散行列","多変量確率"] },
  overloads: [{ id: 'sig-01', example: { values: { p: 0.95, 'options.tail': 'both.tails', 'options.corr': [[1, 0.5], [0.5, 1]] } } }],
};
