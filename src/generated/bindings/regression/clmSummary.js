// rStats.js clmSummary (rstats-ui metadata: regression-1.json).
export default {
  fn: 'clmSummary', area: 'regression', category: 'models',
  title: { en: "Summary of a cumulative link model", ja: "累積リンクモデルの要約" },
  terms: { en: ["ordinal regression", "model summary", "coefficient estimates", "Wald z test", "thresholds"], ja: ["順序ロジスティック回帰", "モデル要約", "係数推定", "Wald z検定", "閾値"] },
  overloads: [{ id: 'sig-01', models: { fit: ['clm'] }, example: { data: { dataset: 'ordinal-longitudinal' }, models: { fit: 'clm' } }}],
};
