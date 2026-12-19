// rStats.js clmVcov (rstats-ui metadata: regression-1.json).
export default {
  fn: 'clmVcov',
  area: 'regression',
  category: 'models',
  title: { en: "Coefficient covariance of a cumulative link model", ja: "累積リンクモデル係数の共分散" },
  terms: { en: ["ordinal regression", "coefficient covariance", "observed information", "variance covariance matrix"], ja: ["順序ロジスティック回帰", "係数共分散", "観測情報", "分散共分散行列"] },
  overloads: [{ id: 'sig-01', models: { fit: ['clm'] }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fit: 'clm' } } }],
};
