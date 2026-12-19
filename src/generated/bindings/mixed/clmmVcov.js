// rStats.js clmmVcov (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'clmmVcov',
  area: 'mixed',
  category: 'models',
  title: { en: "Covariance matrix of cumulative link mixed-model estimates", ja: "累積リンク混合モデル推定値の共分散行列" },
  terms: { en: ["ordinal mixed model", "covariance matrix", "Hessian", "parameter uncertainty", "clmm"], ja: ["順序混合モデル", "共分散行列", "Hessian", "パラメータ不確実性", "clmm"] },
  overloads: [{ id: 'sig-01', models: { fit: ['clmm'] }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fit: 'clmm' } } }],
};
