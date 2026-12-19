// rStats.js pmvt (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pmvt', area: 'distributions', category: 'describe',
  title: { en: "Multivariate t rectangle probability", ja: "多変量t分布の長方形確率" },
  terms: { en: ["multivariate t","rectangle probability","degrees of freedom","correlation matrix","joint probability"], ja: ["多変量t分布","長方形確率","自由度","相関行列","同時確率"] },
  overloads: [{ id: 'sig-01', example: { values: { lower: [-1, -1], upper: [1, 1], df: 5, 'options.corr': [[1, 0.5], [0.5, 1]] } } }],
};
