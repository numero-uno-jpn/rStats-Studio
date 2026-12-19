// rStats.js pmvnorm (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pmvnorm', area: 'distributions', category: 'describe',
  title: { en: "Multivariate normal rectangle probability", ja: "多変量正規分布の長方形確率" },
  terms: { en: ["multivariate normal","rectangle probability","correlation matrix","covariance matrix","joint probability"], ja: ["多変量正規分布","長方形確率","相関行列","共分散行列","同時確率"] },
  overloads: [{ id: 'sig-01', example: { values: { lower: [-1, -1], upper: [1, 1], 'options.corr': [[1, 0.5], [0.5, 1]] } } }],
};
