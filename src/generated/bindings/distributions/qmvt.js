// rStats.js qmvt (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qmvt', area: 'distributions', category: 'describe',
  title: { en: "Multivariate t equicoordinate quantile", ja: "多変量t分布の等座標分位点" },
  terms: { en: ["multivariate t","equicoordinate quantile","degrees of freedom","correlation matrix","multivariate probability"], ja: ["多変量t分布","等座標分位点","自由度","相関行列","多変量確率"] },
  overloads: [{ id: 'sig-01', example: { values: { p: 0.95, df: 5, 'options.tail': 'both.tails', 'options.corr': [[1, 0.5], [0.5, 1]] } } }],
};
