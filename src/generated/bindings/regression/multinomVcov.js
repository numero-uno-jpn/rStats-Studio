// rStats.js multinomVcov (rstats-ui metadata: regression-1.json).
export default {
  fn: 'multinomVcov',
  area: 'regression',
  category: 'models',
  title: { en: "Coefficient covariance of a multinomial model", ja: "多項モデル係数の共分散" },
  terms: { en: ["multinomial regression", "coefficient covariance", "variance covariance matrix", "standard errors"], ja: ["多項回帰", "係数共分散", "分散共分散行列", "標準誤差"] },
  overloads: [{ id: 'sig-01', models: { fit: ['multinom'] }, example: { data: { sample: 'iris' }, models: { fit: 'multinom' } } }],
};
